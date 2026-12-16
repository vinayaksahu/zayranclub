import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  isProductionUsdtEnabled(): boolean {
    return process.env.ENABLE_PRODUCTION_USDT === 'true';
  }

  async createSandboxDepositRequest(userId: string, network: 'TRC20' | 'BEP20', amount: number) {
    if (this.isProductionUsdtEnabled()) {
      throw new BadRequestException('Production USDT requires regulatory clearance');
    }
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const tokenContract =
      network === 'TRC20'
        ? 'TXYZ_TESTNET_TRC20_USDT_CONTRACT'
        : '0xTESTNET_BEP20_USDT_CONTRACT';
    const depositAddress =
      network === 'TRC20'
        ? `T_SANDBOX_${crypto.randomBytes(8).toString('hex')}`
        : `0xSANDBOX_${crypto.randomBytes(8).toString('hex')}`;

    return this.prisma.depositRequest.create({
      data: {
        userId,
        network,
        tokenContract,
        depositAddress,
        amount,
        isSandbox: true,
        status: 'PENDING',
      },
    });
  }

  async createSandboxWithdrawalRequest(
    userId: string,
    network: 'TRC20' | 'BEP20',
    targetAddress: string,
    amount: number,
  ) {
    if (this.isProductionUsdtEnabled()) {
      throw new BadRequestException('Production USDT requires regulatory clearance');
    }
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }
    return this.prisma.withdrawalRequest.create({
      data: {
        userId,
        network,
        targetAddress,
        amount,
        isSandbox: true,
        status: 'PENDING',
      },
    });
  }

  async getUserSummary(userId?: string) {
    if (!userId) {
      return {
        userId: 'demo-player',
        virtualBalance: 10000.0,
        totalRewards: 1250.0,
        totalReferrals: 14,
        totalRounds: 86,
        currency: 'ZAYRAN_CREDITS',
      };
    }
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: {
          wallet: true,
          _count: { select: { referrals: true, gameResults: true } },
          rewards: { select: { amount: true } },
        },
      });
      if (user) {
        const totalRewards = user.rewards.reduce((acc, r) => acc + Number(r.amount), 0);
        return {
          userId: user.id,
          uid: user.uid,
          virtualBalance: Number(user.wallet?.balance ?? 0),
          totalRewards,
          totalReferrals: user._count.referrals,
          totalRounds: user._count.gameResults,
          currency: 'ZAYRAN_CREDITS',
        };
      }
    } catch {
      // ignore offline
    }
    return {
      userId,
      virtualBalance: 10000.0,
      totalRewards: 0,
      totalReferrals: 0,
      totalRounds: 0,
      currency: 'ZAYRAN_CREDITS',
    };
  }
}
