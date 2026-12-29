import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  isProductionUsdtEnabled(): boolean {
    return process.env.ENABLE_PRODUCTION_USDT === 'true';
  }

  private async getPlatformLimits() {
    let minDeposit = 100;
    let maxDeposit = 500000;
    let minWithdrawal = 200;
    let maxWithdrawal = 100000;
    try {
      const cfg = await this.prisma.systemSetting.findUnique({ where: { key: 'platform_config' } });
      const val = cfg?.value as Record<string, unknown> | undefined;
      if (val) {
        if (typeof val.minDeposit === 'number') minDeposit = val.minDeposit;
        if (typeof val.maxDeposit === 'number') maxDeposit = val.maxDeposit;
        if (typeof val.minWithdrawal === 'number') minWithdrawal = val.minWithdrawal;
        if (typeof val.maxWithdrawal === 'number') maxWithdrawal = val.maxWithdrawal;
      }
    } catch {
      // use defaults
    }
    return { minDeposit, maxDeposit, minWithdrawal, maxWithdrawal };
  }

  private async assertActiveUser(userId: string) {
    if (!userId?.trim()) {
      throw new BadRequestException('User ID is required');
    }
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { wallet: true },
    });
    if (!user || user.deletedAt) {
      throw new NotFoundException('User not found');
    }
    if (user.status !== 'ACTIVE') {
      throw new ForbiddenException(`Account is ${user.status.toLowerCase()}`);
    }
    return user;
  }

  async createSandboxDepositRequest(userId: string, network: 'TRC20' | 'BEP20', amount: number) {
    if (this.isProductionUsdtEnabled()) {
      throw new BadRequestException('Production USDT requires regulatory clearance');
    }
    if (network !== 'TRC20' && network !== 'BEP20') {
      throw new BadRequestException('Unsupported network. Use TRC20 or BEP20');
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }
    const user = await this.assertActiveUser(userId);
    if (user.teamId) {
      try {
        const bc = await this.prisma.systemSetting.findUnique({ where: { key: 'branch_controls' } });
        const map = bc?.value as Record<string, { depositsEnabled?: boolean }> | undefined;
        if (map?.[user.teamId]?.depositsEnabled === false) {
          throw new ForbiddenException('Deposits are temporarily paused for this branch');
        }
      } catch (err) {
        if (err instanceof ForbiddenException) throw err;
      }
    }
    const { minDeposit, maxDeposit } = await this.getPlatformLimits();
    if (amount < minDeposit || amount > maxDeposit) {
      throw new BadRequestException(`Deposit must be between ${minDeposit} and ${maxDeposit}`);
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
    if (network !== 'TRC20' && network !== 'BEP20') {
      throw new BadRequestException('Unsupported network. Use TRC20 or BEP20');
    }
    if (!targetAddress?.trim() || targetAddress.trim().length < 6) {
      throw new BadRequestException('Valid target wallet address is required');
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }
    const user = await this.assertActiveUser(userId);
    if (user.teamId) {
      try {
        const bc = await this.prisma.systemSetting.findUnique({ where: { key: 'branch_controls' } });
        const map = bc?.value as Record<string, { withdrawalsEnabled?: boolean }> | undefined;
        if (map?.[user.teamId]?.withdrawalsEnabled === false) {
          throw new ForbiddenException('Withdrawals are temporarily paused for this branch');
        }
      } catch (err) {
        if (err instanceof ForbiddenException) throw err;
      }
    }
    const { minWithdrawal, maxWithdrawal } = await this.getPlatformLimits();
    if (amount < minWithdrawal || amount > maxWithdrawal) {
      throw new BadRequestException(`Withdrawal must be between ${minWithdrawal} and ${maxWithdrawal}`);
    }
    const available = Number(user.wallet?.balance ?? 0) - Number(user.wallet?.locked ?? 0);
    if (!user.wallet || available < amount) {
      throw new BadRequestException('Insufficient available balance for withdrawal');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.virtualWallet.updateMany({
        where: { userId, balance: { gte: Number(user.wallet!.locked) + amount } },
        data: { locked: { increment: amount } },
      });
      if (updated.count === 0) {
        throw new BadRequestException('Insufficient available balance for withdrawal');
      }
      return tx.withdrawalRequest.create({
        data: {
          userId,
          network,
          targetAddress: targetAddress.trim(),
          amount,
          isSandbox: true,
          status: 'PENDING',
        },
      });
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
