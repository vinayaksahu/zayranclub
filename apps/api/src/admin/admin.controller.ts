import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';

interface AdminRequest {
  adminUser: { sub: string; role: string; teamId?: string | null; teamCode?: string | null };
}

@Controller()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('config/public')
  getPublicBootstrap() {
    return this.adminService.getPublicBootstrap();
  }

  @UseGuards(AdminGuard)
  @Get('admin/teams')
  listTeams(@Req() req: AdminRequest) {
    return this.adminService.listTeams(req.adminUser);
  }

  @UseGuards(AdminGuard)
  @Post('admin/teams')
  createTeam(
    @Req() req: AdminRequest,
    @Body()
    body: {
      code: string;
      name: string;
      adminPassword: string;
      financePassword?: string;
      supportPassword?: string;
    },
  ) {
    return this.adminService.createTeam(req.adminUser, body);
  }

  @UseGuards(AdminGuard)
  @Patch('admin/teams/:id')
  updateTeam(
    @Req() req: AdminRequest,
    @Param('id') id: string,
    @Body() body: { name?: string; isActive?: boolean; depositsEnabled?: boolean; withdrawalsEnabled?: boolean },
  ) {
    return this.adminService.updateTeam(req.adminUser, id, body);
  }

  @UseGuards(AdminGuard)
  @Get('admin/teams/:id/inspect')
  inspectTeam(@Req() req: AdminRequest, @Param('id') id: string) {
    return this.adminService.inspectTeam(req.adminUser, id);
  }

  @UseGuards(AdminGuard)
  @Get('admin/branch-controls')
  getBranchControls(@Req() req: AdminRequest) {
    if (req.adminUser.role !== 'SUPER_ROOT_ADMIN') {
      return this.adminService.getBranchControls().then((c) =>
        req.adminUser.teamId ? { [req.adminUser.teamId]: c[req.adminUser.teamId] || { depositsEnabled: true, withdrawalsEnabled: true } } : {},
      );
    }
    return this.adminService.getBranchControls();
  }

  @UseGuards(AdminGuard)
  @Put('admin/branch-controls')
  saveBranchControls(
    @Req() req: AdminRequest,
    @Body() body: Record<string, { depositsEnabled?: boolean; withdrawalsEnabled?: boolean }>,
  ) {
    return this.adminService.saveBranchControls(req.adminUser, body);
  }

  @UseGuards(AdminGuard)
  @Get('admin/dashboard')
  getDashboardStats(@Req() req: AdminRequest) {
    return this.adminService.getDashboardStats(req.adminUser);
  }

  @UseGuards(AdminGuard)
  @Get('admin/users')
  listUsers(
    @Req() req: AdminRequest,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('role') role?: string,
  ) {
    return this.adminService.listUsers(req.adminUser, { search, status, role });
  }

  @UseGuards(AdminGuard)
  @Post('admin/users')
  createUser(
    @Req() req: AdminRequest,
    @Body()
    body: {
      uid?: string;
      phone?: string;
      email?: string;
      password: string;
      displayName: string;
      role?: string;
      vipTier?: string;
      country?: string;
      initialBalance?: number;
      status?: UserStatus;
      teamId?: string;
    },
  ) {
    return this.adminService.createUser(req.adminUser, body);
  }

  @UseGuards(AdminGuard)
  @Patch('admin/users/:id')
  updateUser(
    @Req() req: AdminRequest,
    @Param('id') id: string,
    @Body()
    body: {
      status?: UserStatus;
      vipTier?: string;
      displayName?: string;
      country?: string;
      role?: string;
      twoFactorEnabled?: boolean;
    },
  ) {
    return this.adminService.updateUser(req.adminUser, id, body);
  }

  @UseGuards(AdminGuard)
  @Post('admin/users/:id/wallet')
  adjustWallet(
    @Req() req: AdminRequest,
    @Param('id') id: string,
    @Body() body: { type: 'CREDIT' | 'DEBIT'; amount: number; reason?: string },
  ) {
    return this.adminService.adjustUserWallet(req.adminUser, id, body);
  }

  @UseGuards(AdminGuard)
  @Post('admin/users/:id/reset-password')
  resetPassword(
    @Req() req: AdminRequest,
    @Param('id') id: string,
    @Body() body: { password: string },
  ) {
    return this.adminService.resetUserPassword(req.adminUser, id, body.password);
  }

  @UseGuards(AdminGuard)
  @Get('admin/deposits')
  listDeposits(@Req() req: AdminRequest, @Query('status') status?: string) {
    return this.adminService.listDeposits(req.adminUser, status);
  }

  @UseGuards(AdminGuard)
  @Post('admin/deposits/:id/approve')
  approveDeposit(
    @Req() req: AdminRequest,
    @Param('id') id: string,
    @Body() body: { txHash?: string; adminNotes?: string },
  ) {
    return this.adminService.approveDeposit(req.adminUser, id, body);
  }

  @UseGuards(AdminGuard)
  @Post('admin/deposits/:id/reject')
  rejectDeposit(
    @Req() req: AdminRequest,
    @Param('id') id: string,
    @Body() body: { adminNotes?: string },
  ) {
    return this.adminService.rejectDeposit(req.adminUser, id, body);
  }

  @UseGuards(AdminGuard)
  @Get('admin/withdrawals')
  listWithdrawals(@Req() req: AdminRequest, @Query('status') status?: string) {
    return this.adminService.listWithdrawals(req.adminUser, status);
  }

  @UseGuards(AdminGuard)
  @Post('admin/withdrawals/:id/approve')
  approveWithdrawal(
    @Req() req: AdminRequest,
    @Param('id') id: string,
    @Body() body: { txHash?: string; adminNotes?: string },
  ) {
    return this.adminService.approveWithdrawal(req.adminUser, id, body);
  }

  @UseGuards(AdminGuard)
  @Post('admin/withdrawals/:id/reject')
  rejectWithdrawal(
    @Req() req: AdminRequest,
    @Param('id') id: string,
    @Body() body: { adminNotes?: string },
  ) {
    return this.adminService.rejectWithdrawal(req.adminUser, id, body);
  }

  @UseGuards(AdminGuard)
  @Get('admin/games')
  listGames() {
    return this.adminService.listGames();
  }

  @UseGuards(AdminGuard)
  @Patch('admin/games/:id')
  updateGame(
    @Req() req: AdminRequest,
    @Param('id') id: string,
    @Body()
    body: {
      name?: string;
      description?: string;
      isActive?: boolean;
      minWager?: number;
      maxWager?: number;
      config?: Record<string, unknown>;
    },
  ) {
    return this.adminService.updateGame(req.adminUser, id, body);
  }

  @UseGuards(AdminGuard)
  @Get('admin/game-history')
  listGameHistory(@Req() req: AdminRequest, @Query('gameType') gameType?: string) {
    return this.adminService.listGameHistory(req.adminUser, gameType);
  }

  @UseGuards(AdminGuard)
  @Get('admin/promotions')
  getPromotions() {
    return this.adminService.getPromotions();
  }

  @UseGuards(AdminGuard)
  @Put('admin/promotions')
  savePromotions(@Req() req: AdminRequest, @Body() body: Record<string, unknown>) {
    return this.adminService.savePromotions(req.adminUser, body);
  }

  @UseGuards(AdminGuard)
  @Get('admin/settings')
  getSettings() {
    return this.adminService.getSettings();
  }

  @UseGuards(AdminGuard)
  @Put('admin/settings')
  saveSettings(
    @Req() req: AdminRequest,
    @Body() body: { platform?: Record<string, unknown>; popup?: Record<string, unknown> },
  ) {
    return this.adminService.saveSettings(req.adminUser, body);
  }

  @UseGuards(AdminGuard)
  @Get('admin/logs')
  listAuditLogs(@Req() req: AdminRequest) {
    return this.adminService.listAuditLogs(req.adminUser);
  }

  @UseGuards(AdminGuard)
  @Get('admin/support')
  listSupportTickets(@Req() req: AdminRequest) {
    return this.adminService.listSupportTickets(req.adminUser);
  }

  @UseGuards(AdminGuard)
  @Patch('admin/support/:id')
  replySupportTicket(
    @Req() req: AdminRequest,
    @Param('id') id: string,
    @Body() body: { reply: string; status?: string },
  ) {
    return this.adminService.replySupportTicket(req.adminUser, id, body);
  }

  @UseGuards(AdminGuard)
  @Post('admin/notifications/broadcast')
  broadcastNotification(
    @Req() req: AdminRequest,
    @Body() body: { title: string; message: string; userId?: string },
  ) {
    return this.adminService.broadcastNotification(req.adminUser, body);
  }
}
