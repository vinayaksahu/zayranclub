import { Body, Controller, Get, Headers, Post, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('login')
  async login(
    @Body()
    body: {
      identifier: string;
      password: string;
      portal?: 'SUPER_ROOT' | 'ADMIN' | 'PLAYER';
    },
  ) {
    return this.authService.login(body.identifier, body.password, body.portal);
  }

  @Post('register')
  async register(
    @Body()
    body: {
      identifier?: string;
      phone?: string;
      email?: string;
      password: string;
      displayName?: string;
      referralCode?: string;
    },
  ) {
    return this.authService.register(body);
  }

  @Get('me')
  async me(@Headers('authorization') authHeader?: string) {
    const claims = this.authService.verifyAccessToken(authHeader);
    if (!claims) {
      throw new UnauthorizedException('Missing or invalid token');
    }
    const user = await this.prisma.user.findUnique({
      where: { id: claims.sub },
      include: { role: true, profile: true, wallet: true, referralCode: true, team: true },
    });
    if (!user || user.deletedAt) {
      throw new UnauthorizedException('User not found');
    }
    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException(`Account is ${user.status.toLowerCase()}`);
    }
    return {
      id: user.id,
      uid: user.uid,
      email: user.email,
      phone: user.phone,
      role: user.role.name,
      status: user.status,
      teamId: user.teamId || null,
      teamCode: user.team?.code || null,
      teamName: user.team?.name || null,
      parentAdminId: user.parentAdminId || null,
      displayName: user.profile?.displayName || user.uid,
      vipTier: user.profile?.vipTier || 'VIP0',
      balance: Number(user.wallet?.balance ?? 0),
      referralCode: user.referralCode?.code || null,
    };
  }
}
