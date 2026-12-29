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
    let allowRegistrations = true;
    let requireInviteCode = false;
    try {
      const cfg = await this.prisma.systemSetting.findUnique({ where: { key: 'platform_config' } });
      const val = cfg?.value as Record<string, unknown> | undefined;
      if (val) {
        if (typeof val.defaultWelcomeBonus === 'number') welcomeBonus = val.defaultWelcomeBonus;
        if (typeof val.allowRegistrations === 'boolean') allowRegistrations = val.allowRegistrations;
        if (typeof val.requireInviteCode === 'boolean') requireInviteCode = val.requireInviteCode;
      }
    } catch {
      // ignore
    }

    if (!allowRegistrations) {
      throw new ForbiddenException('New registrations are currently paused');
    }
    if (requireInviteCode && !body.referralCode?.trim()) {
      throw new BadRequestException('An invite code is required to register');
    }

    let referrer: { id: string; teamId: string | null } | null = null;
    if (body.referralCode?.trim()) {
      const refCode = await this.prisma.referralCode.findUnique({
        where: { code: body.referralCode.trim() },
        include: { user: { select: { id: true, teamId: true } } },
      });
      if (refCode) {
        referrer = refCode.user;
      } else if (requireInviteCode) {
        throw new BadRequestException('Invalid invitation code');
      }
    }

    const existingUids = await this.prisma.user.findMany({
      where: { uid: { startsWith: 'ZC' } },
      select: { uid: true },
    });
    let maxNum = 1000;
    for (const row of existingUids) {
      const m = row.uid?.match(/^ZC(\d+)$/i);
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n > maxNum) maxNum = n;
      }
    }
    const uid = `ZC${maxNum + 1}`;
    const passwordHash = await this.hashPassword(body.password);

    const created = await this.prisma.user.create({
      data: {
        uid,
        phone: rawPhone || null,
        email: rawEmail ? rawEmail.toLowerCase() : null,
        passwordHash,
        status: 'ACTIVE',
        roleId: playerRole.id,
        teamId: referrer?.teamId || null,
        parentAdminId: referrer?.id || null,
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
        team: true,
      },
    });

    if (referrer && referrer.id !== created.id) {
      await this.prisma.referralRelationship
        .create({
          data: {
            referrerId: referrer.id,
            referredId: created.id,
            level: 1,
          },
        })
        .catch(() => undefined);
    }

    return {
      registered: true,
      ...this.issueTokens(created.id, created.role.name, {
        uid: created.uid,
        email: created.email,
        phone: created.phone,
        status: created.status,
        teamId: created.teamId || null,
        teamCode: created.team?.code || null,
        teamName: created.team?.name || null,
        displayName: created.profile?.displayName,
        vipTier: created.profile?.vipTier,
        balance: Number(created.wallet?.balance ?? welcomeBonus),
        referralCode: created.referralCode?.code,
      }),
    };
  }
}
