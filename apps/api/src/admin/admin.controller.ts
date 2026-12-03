import { Controller, Get } from '@nestjs/common';

@Controller('admin')
export class AdminController {
  @Get('dashboard')
  getDashboardStats() {
    return {
      totalUsers: 1248,
      activeUsers: 342,
      newRegistrationsToday: 29,
      totalDemoCreditsIssued: 12480000,
      totalVirtualCreditsUsed: 4820500,
      totalGameRounds: 42910,
      pendingSandboxDeposits: 4,
      pendingSandboxWithdrawals: 2,
      roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN'],
    };
  }
}
