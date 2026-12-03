import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { WalletService } from './wallet.service';

@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get('status')
  getStatus() {
    return {
      mode: 'VIRTUAL_DEMO_CREDITS',
      productionUsdtEnabled: this.walletService.isProductionUsdtEnabled(),
      supportedNetworks: ['TRC20', 'BEP20'],
    };
  }

  @Post('deposit/sandbox')
  requestDeposit(@Body() body: { userId: string; network: 'TRC20' | 'BEP20'; amount: number }) {
    return this.walletService.createSandboxDepositRequest(
      body.userId,
      body.network,
      Number(body.amount),
    );
  }

  @Post('withdraw/sandbox')
  requestWithdrawal(
    @Body() body: { userId: string; network: 'TRC20' | 'BEP20'; targetAddress: string; amount: number },
  ) {
    return this.walletService.createSandboxWithdrawalRequest(
      body.userId,
      body.network,
      body.targetAddress,
      Number(body.amount),
    );
  }

  @Get('demo-summary')
  getDemoSummary(@Query('userId') userId: string) {
    return {
      userId: userId || 'demo-player',
      virtualBalance: 10000.0,
      totalRewards: 1250.0,
      totalReferrals: 14,
      totalRounds: 86,
      currency: 'ZAYRAN_CREDITS',
    };
  }
}
