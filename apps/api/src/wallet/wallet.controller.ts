import { Body, Controller, ForbiddenException, Get, Headers, Post, Query, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from './wallet.service';

const FINANCE_ADMIN_ROLES = new Set(['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN']);

@Controller('wallet')
export class WalletController {
  constructor(
    private readonly walletService: WalletService,
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  private async resolveTargetUserId(authHeader: string | undefined, requestedUserId: string): Promise<string> {
    if (!authHeader) {
      throw new UnauthorizedException('Authentication required');
    }
    const claims = this.authService.verifyAccessToken(authHeader);
    if (!claims) {
      throw new UnauthorizedException('Invalid or expired token');
    }
    if (!requestedUserId || requestedUserId === claims.sub) {
      return claims.sub;
    }
    if (!FINANCE_ADMIN_ROLES.has(claims.role)) {
      throw new ForbiddenException('Cannot act on another user wallet');
    }
    if (claims.role !== 'SUPER_ROOT_ADMIN') {
      const target = await this.prisma.user.findUnique({
        where: { id: requestedUserId },
        include: { role: true },
      });
      if (!target || target.deletedAt || target.role.name === 'SUPER_ROOT_ADMIN' || !claims.teamId || target.teamId !== claims.teamId) {
        throw new ForbiddenException('Target user is outside your team scope');
      }
    }
    return requestedUserId;
  }

  @Get('status')
  getStatus() {
    return {
      mode: 'VIRTUAL_DEMO_CREDITS',
      productionUsdtEnabled: this.walletService.isProductionUsdtEnabled(),
      supportedNetworks: ['TRC20', 'BEP20'],
    };
  }

  @Post('deposit/sandbox')
  async requestDeposit(
    @Headers('authorization') authHeader: string | undefined,
    @Body() body: { userId: string; network: 'TRC20' | 'BEP20'; amount: number },
  ) {
    const userId = await this.resolveTargetUserId(authHeader, body.userId);
    return this.walletService.createSandboxDepositRequest(
      userId,
      body.network,
      Number(body.amount),
    );
  }

  @Post('withdraw/sandbox')
  async requestWithdrawal(
    @Headers('authorization') authHeader: string | undefined,
    @Body() body: { userId: string; network: 'TRC20' | 'BEP20'; targetAddress: string; amount: number },
  ) {
    const userId = await this.resolveTargetUserId(authHeader, body.userId);
    return this.walletService.createSandboxWithdrawalRequest(
      userId,
      body.network,
      body.targetAddress,
      Number(body.amount),
    );
  }

  @Get('demo-summary')
  getDemoSummary(@Query('userId') userId: string) {
    return this.walletService.getUserSummary(userId);
  }
}
