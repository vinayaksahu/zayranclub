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
}
