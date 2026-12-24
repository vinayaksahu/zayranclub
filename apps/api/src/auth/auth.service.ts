import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  issueTokens(userId: string, role: string, extra?: Record<string, unknown>) {
    const payload = {
      sub: userId,
      role,
      teamId: (extra?.teamId as string | null | undefined) ?? null,
      teamCode: (extra?.teamCode as string | null | undefined) ?? null,
    };
    return {
      accessToken: this.jwtService.sign(payload),
      user: { id: userId, role, ...extra },
    };
  }

  verifyAccessToken(
    authHeader?: string,
  ): { sub: string; role: string; teamId?: string | null; teamCode?: string | null } | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    try {
      const token = authHeader.slice(7).trim();
      return this.jwtService.verify<{
        sub: string;
        role: string;
        teamId?: string | null;
        teamCode?: string | null;
      }>(token);
    } catch {
      return null;
    }
  }

  private normalizePhoneVariants(identifier: string): string[] {
    const trimmed = identifier.trim();
    const digits = trimmed.replace(/\D/g, '');
    const variants = new Set<string>([trimmed]);
    if (digits.length >= 10) {
      variants.add(digits);
      variants.add(digits.slice(-10));
    }
    return Array.from(variants);
  }

  async login(
    identifier: string,
    password: string,
    portal?: 'SUPER_ROOT' | 'ADMIN' | 'PLAYER',
  ) {
    const clean = (identifier || '').trim();
    if (!clean || !password) {
      throw new BadRequestException('Identifier and password are required');
    }

    const phoneVariants = this.normalizePhoneVariants(clean);
    const user = await this.prisma.user.findFirst({
      where: {
        deletedAt: null,
        OR: [
          { uid: { equals: clean, mode: 'insensitive' } },
          { email: { equals: clean, mode: 'insensitive' } },
          { phone: { in: phoneVariants } },
        ],
      },
      include: {
        role: true,
        profile: true,
        wallet: true,
        referralCode: true,
        team: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const valid = await this.verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    // Strict stealth portal isolation: never reveal higher roles or wrong portals exist
    const roleName = user.role.name;
    if (portal === 'SUPER_ROOT' && roleName !== 'SUPER_ROOT_ADMIN') {
      throw new UnauthorizedException('Invalid credentials.');
    }
    if (
      portal === 'ADMIN' &&
      !['ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN', 'SUPER_ADMIN'].includes(roleName)
    ) {
      throw new UnauthorizedException('Invalid credentials.');
    }
    if (portal === 'PLAYER' && roleName === 'SUPER_ROOT_ADMIN') {
      throw new UnauthorizedException('Invalid credentials.');
    }
    if (!portal && roleName === 'SUPER_ROOT_ADMIN') {
      throw new UnauthorizedException('Invalid credentials.');
    }

    if (user.team && !user.team.isActive && roleName !== 'SUPER_ROOT_ADMIN') {
      throw new ForbiddenException('Account access is currently disabled.');
    }

    if (user.status === 'BANNED') {
      throw new ForbiddenException('Account is banned. Contact support.');
    }
    if (user.status === 'SUSPENDED') {
      throw new ForbiddenException('Account is temporarily suspended.');
    }

    return this.issueTokens(user.id, roleName, {
      uid: user.uid,
      email: user.email,
      phone: user.phone,
      status: user.status,
      teamId: user.teamId || null,
      teamCode: user.team?.code || null,
      teamName: user.team?.name || null,
      parentAdminId: user.parentAdminId || null,
      displayName: user.profile?.displayName || user.uid || 'Member',
      vipTier: user.profile?.vipTier || 'VIP0',
      country: user.profile?.country || 'IN',
      balance: Number(user.wallet?.balance ?? 0),
      referralCode: user.referralCode?.code || null,
    });
  }

  async register(body: {
    identifier?: string;
    phone?: string;
    email?: string;
    password: string;
    displayName?: string;
    referralCode?: string;
  }) {
    const rawPhone = (body.phone || (!body.identifier?.includes('@') ? body.identifier : '') || '').trim();
    const rawEmail = (body.email || (body.identifier?.includes('@') ? body.identifier : '') || '').trim();

    if (!rawPhone && !rawEmail) {
      throw new BadRequestException('Phone number or email is required');
    }
    if (!body.password || body.password.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters');
    }

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          ...(rawPhone ? [{ phone: rawPhone }] : []),
          ...(rawEmail ? [{ email: rawEmail.toLowerCase() }] : []),
        ],
      },
    });
    if (existing) {
      throw new BadRequestException('An account with this phone/email already exists');
    }

    const playerRole = await this.prisma.role.upsert({
      where: { name: 'PLAYER' },
      update: {},
      create: { name: 'PLAYER', description: 'Standard player account' },
    });

    let welcomeBonus = 10000;
    try {
      const cfg = await this.prisma.systemSetting.findUnique({ where: { key: 'platform_config' } });
      const val = cfg?.value as Record<string, unknown> | undefined;
      if (val && typeof val.defaultWelcomeBonus === 'number') {
        welcomeBonus = val.defaultWelcomeBonus;
      }
    } catch {
      // ignore
    }

    const count = await this.prisma.user.count();
    const uid = `ZC${1001 + count}`;
    const passwordHash = await this.hashPassword(body.password);

    const created = await this.prisma.user.create({
      data: {
        uid,
        phone: rawPhone || null,
        email: rawEmail ? rawEmail.toLowerCase() : null,
        passwordHash,
        status: 'ACTIVE',
        roleId: playerRole.id,
        profile: {
          create: {
            displayName: body.displayName?.trim() || `MEMBER${(rawPhone || rawEmail).slice(-4).toUpperCase()}`,
            vipTier: 'VIP0',
            country: 'IN',
          },
        },
        wallet: {
          create: {
            balance: welcomeBonus,
            locked: 0,
          },
        },
        referralCode: {
          create: {
            code: `${uid}${Math.floor(100 + Math.random() * 900)}`,
          },
        },
      },
      include: {
        role: true,
        profile: true,
        wallet: true,
        referralCode: true,
      },
    });

    if (body.referralCode) {
      const refCode = await this.prisma.referralCode.findUnique({
        where: { code: body.referralCode.trim() },
      });
      if (refCode && refCode.userId !== created.id) {
        await this.prisma.referralRelationship
          .create({
            data: {
              referrerId: refCode.userId,
              referredId: created.id,
              level: 1,
            },
          })
          .catch(() => undefined);
      }
    }

    return {
      registered: true,
      ...this.issueTokens(created.id, created.role.name, {
        uid: created.uid,
        email: created.email,
        phone: created.phone,
        status: created.status,
        displayName: created.profile?.displayName,
        vipTier: created.profile?.vipTier,
        balance: Number(created.wallet?.balance ?? welcomeBonus),
        referralCode: created.referralCode?.code,
      }),
    };
  }
}
