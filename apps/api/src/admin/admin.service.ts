import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

export interface AdminActor {
  sub: string;
  role: string;
  teamId?: string | null;
  teamCode?: string | null;
}
import { GameType, Prisma, RequestStatus, UserStatus } from '@prisma/client';
import * as crypto from 'crypto';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';

export const DEFAULT_PLATFORM_CONFIG = {
  platformName: 'ZayranClub',
  currencySymbol: '₹',
  currencyCode: 'ZC',
  maintenanceMode: false,
  maintenanceMessage: 'Platform is undergoing scheduled maintenance. Please check back shortly.',
  enableRealMoneyGaming: false,
  enableProductionUsdt: false,
  usdtNetworkMode: 'TESTNET_SANDBOX',
  allowRegistrations: true,
  requireInviteCode: false,
  defaultWelcomeBonus: 10000,
  defaultCountryCode: '+91',
  minDeposit: 100,
  maxDeposit: 500000,
  dailyDepositLimit: 1000000,
  minWithdrawal: 200,
  maxWithdrawal: 100000,
  dailyWithdrawalCountLimit: 5,
  withdrawalFeePercent: 0,
  highRiskWithdrawalThreshold: 25000,
  require2faForAdmin: true,
  sessionTimeoutMinutes: 1440,
  rateLimitPerMinute: 100,
  trc20TreasuryAddress: 'TXYZ_SANDBOX_TREASURY_9081A',
  bep20TreasuryAddress: '0xSANDBOX_BEP20_TREASURY_441F',
  marqueeAnnouncement: 'Attention! ZayranClub is in Virtual-Credit Demo Mode.',
  supportHandle: '@ZayranSupportDemo',
};

export const DEFAULT_POPUP_CONFIG = {
  enabled: true,
  title: 'Extra First Deposit Bonus',
  subtitle: 'Welcome to ZayranClub Demo! Claim bonus tiers on your virtual wallet.',
  ctaText: 'Deposit',
  tiers: [
    { deposit: 200, bonus: 20 },
    { deposit: 500, bonus: 50 },
    { deposit: 1000, bonus: 100 },
    { deposit: 5000, bonus: 500 },
  ],
};

export const DEFAULT_PROMOTIONS_CONFIG = {
  activityAward: {
    enabled: true,
    title: 'Activity Award',
    subtitle: 'Complete daily betting & mission milestones to earn bonus credits',
    autoClaim: false,
    tiers: [
      { id: 'act-1', label: 'Daily Wager ₹500', targetWager: 500, reward: 18 },
      { id: 'act-2', label: 'Daily Wager ₹2,000', targetWager: 2000, reward: 68 },
      { id: 'act-3', label: 'Daily Wager ₹10,000', targetWager: 10000, reward: 288 },
      { id: 'act-4', label: 'Daily Wager ₹50,000', targetWager: 50000, reward: 1288 },
    ],
  },
  invitationBonus: {
    enabled: true,
    title: 'Invitation bonus',
    subtitle: 'Invite friends and earn tiered referral milestone rewards',
    minQualifiedDeposit: 200,
    level1CommissionPct: 0.6,
    level2CommissionPct: 0.25,
    level3CommissionPct: 0.1,
    tiers: [
      { id: 'inv-1', invitees: 1, reward: 55 },
      { id: 'inv-2', invitees: 3, reward: 155 },
      { id: 'inv-3', invitees: 10, reward: 555 },
      { id: 'inv-4', invitees: 50, reward: 2999 },
    ],
  },
  bettingRebate: {
    enabled: true,
    title: 'Betting rebate',
    subtitle: 'Automatic daily cashback based on valid game wager volume',
    minDailyWager: 100,
    maxDailyRebate: 5000,
    settlementMode: 'INSTANT',
    rates: [
      { category: 'Lottery / Big Small', ratePct: 0.5 },
      { category: 'Royal Ascent Crash', ratePct: 0.4 },
      { category: 'Dubai Andar Bahar', ratePct: 0.45 },
      { category: 'Vault Mines', ratePct: 0.4 },
      { category: 'Royal Rummy', ratePct: 0.6 },
    ],
  },
  superJackpot: {
    enabled: true,
    title: 'Super Jackpot',
    subtitle: 'Hit high multipliers in qualifying games to unlock Super Jackpot prizes',
    poolDisplayAmount: 250000,
    minBetAmount: 20,
    maxDailyClaims: 3,
    tiers: [
      { id: 'jp-1', minMultiplier: 10, reward: 100 },
      { id: 'jp-2', minMultiplier: 25, reward: 350 },
      { id: 'jp-3', minMultiplier: 50, reward: 1200 },
      { id: 'jp-4', minMultiplier: 100, reward: 5000 },
    ],
  },
  inviteWheel: {
    enabled: true,
    title: 'Invite Wheel',
    subtitle: 'Spin the wheel for instant ZC rewards with every qualified invite',
    invitesPerSpin: 1,
    dailySpinLimit: 5,
    segments: [
      { id: 'w-1', label: '₹10 ZC', amount: 10, weight: 30, color: '#f95959' },
      { id: 'w-2', label: '₹25 ZC', amount: 25, weight: 24, color: '#ffa82e' },
      { id: 'w-3', label: '₹50 ZC', amount: 50, weight: 18, color: '#18b660' },
      { id: 'w-4', label: '₹100 ZC', amount: 100, weight: 12, color: '#6da7f4' },
      { id: 'w-5', label: '₹250 ZC', amount: 250, weight: 8, color: '#c86eff' },
      { id: 'w-6', label: '₹500 ZC', amount: 500, weight: 4, color: '#f95959' },
      { id: 'w-7', label: '₹1,000 ZC', amount: 1000, weight: 2, color: '#fb5b5b' },
      { id: 'w-8', label: '₹15 Bonus', amount: 15, weight: 2, color: '#14b8a6' },
    ],
  },
  gifts: {
    enabled: true,
    title: 'Gifts',
    subtitle: 'Create & manage gift redemption codes for players',
    codes: [
      { code: 'ZAYRAN500', amount: 500, maxUses: 500, usedCount: 42, active: true, expiresAt: '2026-12-31' },
      { code: 'ROYAL100', amount: 100, maxUses: 1000, usedCount: 184, active: true, expiresAt: '2026-12-31' },
      { code: 'DUBAI2026', amount: 250, maxUses: 300, usedCount: 19, active: true, expiresAt: '2026-12-31' },
      { code: 'VIPBONUS', amount: 1000, maxUses: 50, usedCount: 7, active: true, expiresAt: '2026-12-31' },
    ],
  },
  attendanceBonus: {
    enabled: true,
    title: 'Attendance bonus',
    subtitle: '7-day consecutive daily check-in reward schedule',
    resetOnMiss: true,
    minWagerRequired: 0,
    days: [
      { day: 1, reward: 20 },
      { day: 2, reward: 50 },
      { day: 3, reward: 100 },
      { day: 4, reward: 150 },
      { day: 5, reward: 200 },
      { day: 6, reward: 250 },
      { day: 7, reward: 500 },
    ],
  },
  banners: [
    { id: 'b-1', title: 'ZayranClub Official Creator Program', tag: 'CREATOR', active: true, rewardText: 'Earn up to ₹5,000/wk' },
    { id: 'b-2', title: '10-Day Top-Up Demo Bonus', tag: 'DEPOSIT', active: true, rewardText: 'Up to 10% Extra ZC' },
    { id: 'b-3', title: 'Win Go Win Streak Bonus', tag: 'LOTTERY', active: true, rewardText: '8x Streak = ₹888 ZC' },
    { id: 'b-4', title: 'Royal Ascent High Multiplier Bonus', tag: 'CRASH', active: true, rewardText: 'Hit 20x+ for Jackpot' },
    { id: 'b-5', title: 'Weekly Mystery Demo Bonus', tag: 'VIP', active: true, rewardText: 'Every Monday 12:00' },
  ],
};

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
  ) {}

  private async writeLog(adminId: string, action: string, targetId?: string, details?: unknown) {
    try {
      await this.prisma.adminLog.create({
        data: {
          adminId,
          action,
          targetId: targetId || null,
          details: (details ?? {}) as Prisma.InputJsonValue,
        },
      });
    } catch {
      // Avoid breaking flow if log write fails
    }
  }

  private isRoot(actor: AdminActor): boolean {
    return actor.role === 'SUPER_ROOT_ADMIN';
  }

  private requireTeamId(actor: AdminActor): string {
    if (!actor.teamId) {
      throw new ForbiddenException('Account is not assigned to an active team');
    }
    return actor.teamId;
  }

  private assertRole(actor: AdminActor, allowed: string[], message = 'Insufficient role privileges') {
    if (!allowed.includes(actor.role)) {
      throw new ForbiddenException(message);
    }
  }

  private getTeamUserWhere(actor: AdminActor): Prisma.UserWhereInput {
    if (this.isRoot(actor)) {
      return { deletedAt: null };
    }
    const teamId = this.requireTeamId(actor);
    return {
      deletedAt: null,
      teamId,
      role: { name: { not: 'SUPER_ROOT_ADMIN' } },
    };
  }

  private async generateUniqueUid(prefix = 'ZC'): Promise<string> {
    const existing = await this.prisma.user.findMany({
      where: { uid: { startsWith: prefix } },
      select: { uid: true },
    });
    let maxNum = 1000;
    const re = new RegExp(`^${prefix}(\\d+)$`, 'i');
    for (const row of existing) {
      const m = row.uid?.match(re);
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n > maxNum) maxNum = n;
      }
    }
    return `${prefix}${maxNum + 1}`;
  }

  private assertRoot(actor: AdminActor) {
    if (!this.isRoot(actor)) {
      throw new ForbiddenException('Insufficient privileges');
    }
  }

  private async assertUserInScope(actor: AdminActor, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true, profile: true },
    });
    if (!user || user.deletedAt) {
      throw new NotFoundException('User not found');
    }
    if (!this.isRoot(actor)) {
      const teamId = this.requireTeamId(actor);
      if (user.role.name === 'SUPER_ROOT_ADMIN' || user.teamId !== teamId) {
        throw new NotFoundException('User not found');
      }
    }
    return user;
  }

  private assertCanManageTargetUser(actor: AdminActor, targetRoleName: string) {
    if (this.isRoot(actor)) return;
    if (targetRoleName === 'SUPER_ROOT_ADMIN' || targetRoleName === 'SUPER_ADMIN') {
      throw new ForbiddenException('Cannot modify this account');
    }
    if (actor.role === 'SUPPORT_ADMIN' || actor.role === 'FINANCE_ADMIN') {
      if (targetRoleName !== 'PLAYER') {
        throw new ForbiddenException('Only team admins can modify staff accounts');
      }
    } else if (actor.role === 'ADMIN' || actor.role === 'SUPER_ADMIN') {
      if (targetRoleName === 'ADMIN') {
        throw new ForbiddenException('Cannot modify peer admin accounts');
      }
    }
  }

  async getBranchControls(): Promise<Record<string, { depositsEnabled: boolean; withdrawalsEnabled: boolean }>> {
    try {
      const row = await this.prisma.systemSetting.findUnique({ where: { key: 'branch_controls' } });
      if (row?.value && typeof row.value === 'object') {
        return row.value as Record<string, { depositsEnabled: boolean; withdrawalsEnabled: boolean }>;
      }
    } catch {
      // default empty
    }
    return {};
  }

  async saveBranchControls(
    actor: AdminActor,
    controls: Record<string, { depositsEnabled?: boolean; withdrawalsEnabled?: boolean }>,
  ) {
    this.assertRoot(actor);
    const current = await this.getBranchControls();
    const merged: Record<string, { depositsEnabled: boolean; withdrawalsEnabled: boolean }> = { ...current };
    for (const [teamId, cfg] of Object.entries(controls || {})) {
      const prev = merged[teamId] || { depositsEnabled: true, withdrawalsEnabled: true };
      merged[teamId] = {
        depositsEnabled: cfg.depositsEnabled !== undefined ? Boolean(cfg.depositsEnabled) : prev.depositsEnabled,
        withdrawalsEnabled: cfg.withdrawalsEnabled !== undefined ? Boolean(cfg.withdrawalsEnabled) : prev.withdrawalsEnabled,
      };
    }
    await this.prisma.systemSetting.upsert({
      where: { key: 'branch_controls' },
      update: { value: merged as Prisma.InputJsonValue },
      create: { key: 'branch_controls', value: merged as Prisma.InputJsonValue },
    });
    await this.writeLog(actor.sub, 'BRANCH_CONTROLS_UPDATED', 'branch_controls', { teams: Object.keys(controls || {}) });
    return merged;
  }

  async listTeams(actor: AdminActor) {
    this.assertRoot(actor);
    const [teams, controls, allDeposits, allWithdrawals] = await Promise.all([
      this.prisma.adminTeam.findMany({
        orderBy: { createdAt: 'asc' },
        include: {
          users: {
            where: { deletedAt: null },
            include: { role: true, profile: true, wallet: true },
          },
        },
      }),
      this.getBranchControls(),
      this.prisma.depositRequest.findMany({
        select: { amount: true, status: true, user: { select: { teamId: true } } },
      }),
      this.prisma.withdrawalRequest.findMany({
        select: { amount: true, status: true, user: { select: { teamId: true } } },
      }),
    ]);

    return teams.map((t) => {
      const admin =
        t.users.find((u) => u.id === t.ownerAdminId) ||
        t.users.find((u) => u.role.name === 'ADMIN');
      const finance = t.users.find((u) => u.role.name === 'FINANCE_ADMIN');
      const support = t.users.find((u) => u.role.name === 'SUPPORT_ADMIN');
      const subAdmins = t.users
        .filter((u) => u.role.name === 'FINANCE_ADMIN' || u.role.name === 'SUPPORT_ADMIN')
        .map((u) => ({
          id: u.id,
          uid: u.uid,
          email: u.email,
          phone: u.phone,
          role: u.role.name,
          displayName: u.profile?.displayName,
          status: u.status,
          balance: Number(u.wallet?.balance ?? 0),
        }));
      const players = t.users.filter((u) => u.role.name === 'PLAYER');
      const activePlayerCount = players.filter((p) => p.status === 'ACTIVE').length;
      const totalBalance = players.reduce((s, p) => s + Number(p.wallet?.balance ?? 0), 0);
      const totalLocked = players.reduce((s, p) => s + Number(p.wallet?.locked ?? 0), 0);

      const branchDeps = allDeposits.filter((d) => d.user.teamId === t.id);
      const branchWdrs = allWithdrawals.filter((w) => w.user.teamId === t.id);
      const approvedDeps = branchDeps.filter((d) => d.status === 'APPROVED' || d.status === 'COMPLETED');
      const pendingDeps = branchDeps.filter((d) => d.status === 'PENDING');
      const completedWdrs = branchWdrs.filter((w) => w.status === 'APPROVED' || w.status === 'COMPLETED');
      const pendingWdrs = branchWdrs.filter((w) => w.status === 'PENDING');
      const branchCfg = controls[t.id] || { depositsEnabled: true, withdrawalsEnabled: true };

      return {
        id: t.id,
        code: t.code,
        name: t.name,
        isActive: t.isActive,
        ownerAdminId: t.ownerAdminId,
        depositsEnabled: branchCfg.depositsEnabled,
        withdrawalsEnabled: branchCfg.withdrawalsEnabled,
        createdAt: t.createdAt,
        admin: admin
          ? {
              id: admin.id,
              uid: admin.uid,
              email: admin.email,
              phone: admin.phone,
              displayName: admin.profile?.displayName,
              status: admin.status,
              balance: Number(admin.wallet?.balance ?? 0),
            }
          : null,
        finance: finance
          ? { id: finance.id, uid: finance.uid, email: finance.email, phone: finance.phone, displayName: finance.profile?.displayName, status: finance.status }
          : null,
        support: support
          ? { id: support.id, uid: support.uid, email: support.email, phone: support.phone, displayName: support.profile?.displayName, status: support.status }
          : null,
        subAdmins,
        playerCount: players.length,
        activePlayerCount,
        totalPlayerBalance: totalBalance,
        totalPlayerLocked: totalLocked,
        approvedDepositsAmount: approvedDeps.reduce((s, d) => s + Number(d.amount), 0),
        pendingDepositsCount: pendingDeps.length,
        pendingDepositsAmount: pendingDeps.reduce((s, d) => s + Number(d.amount), 0),
        completedWithdrawalsAmount: completedWdrs.reduce((s, w) => s + Number(w.amount), 0),
        pendingWithdrawalsCount: pendingWdrs.length,
        pendingWithdrawalsAmount: pendingWdrs.reduce((s, w) => s + Number(w.amount), 0),
      };
    });
  }

  async inspectTeam(actor: AdminActor, teamId: string) {
    this.assertRoot(actor);
    const team = await this.prisma.adminTeam.findUnique({ where: { id: teamId } });
    if (!team) throw new NotFoundException('Branch team not found');
    const scoped: AdminActor = { sub: actor.sub, role: 'ADMIN', teamId: team.id, teamCode: team.code };
    const [controls, users, deposits, withdrawals, gameHistory, auditLogs, tickets] = await Promise.all([
      this.getBranchControls(),
      this.listUsers(scoped),
      this.listDeposits(scoped),
      this.listWithdrawals(scoped),
      this.listGameHistory(scoped),
      this.listAuditLogs(scoped),
      this.listSupportTickets(scoped),
    ]);
    const branchCfg = controls[team.id] || { depositsEnabled: true, withdrawalsEnabled: true };
    return {
      team: { ...team, ...branchCfg },
      admin: users.find((u) => u.id === team.ownerAdminId) || users.find((u) => u.role === 'ADMIN') || null,
      subAdmins: users.filter((u) => u.role === 'FINANCE_ADMIN' || u.role === 'SUPPORT_ADMIN'),
      members: users.filter((u) => u.role === 'PLAYER'),
      deposits,
      withdrawals,
      gameHistory,
      auditLogs,
      tickets,
    };
  }

  async createTeam(
    actor: AdminActor,
    body: {
      code: string;
      name: string;
      adminPassword: string;
      financePassword?: string;
      supportPassword?: string;
    },
  ) {
    this.assertRoot(actor);
    const code = (body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    if (!code || code.length < 3) {
      throw new BadRequestException('Team code must be at least 3 characters (A-Z, 0-9, _)');
    }
    if (!body.adminPassword || body.adminPassword.length < 6) {
      throw new BadRequestException('Admin password must be at least 6 characters');
    }
    const existing = await this.prisma.adminTeam.findUnique({ where: { code } });
    if (existing) {
      throw new BadRequestException('Team code already exists');
    }

    const slug = code.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (slug.length < 3) {
      throw new BadRequestException('Team code must contain at least 3 letters or digits');
    }
    const finPw = body.financePassword?.trim() || body.adminPassword;
    const supPw = body.supportPassword?.trim() || body.adminPassword;
    if (finPw.length < 6 || supPw.length < 6) {
      throw new BadRequestException('Finance and support passwords must be at least 6 characters');
    }

    const uidsToCheck = [slug, `${slug}finance`, `${slug}support`];
    const emailsToCheck = [
      `${slug}admin@zayran.club`,
      `${slug}finance@zayran.club`,
      `${slug}support@zayran.club`,
    ];
    const conflict = await this.prisma.user.findFirst({
      where: {
        OR: [{ uid: { in: uidsToCheck } }, { email: { in: emailsToCheck } }],
      },
      select: { uid: true, email: true },
    });
    if (conflict) {
      throw new BadRequestException('A team account with this code/email already exists');
    }

    const [adminHash, finHash, supHash] = await Promise.all([
      this.authService.hashPassword(body.adminPassword),
      this.authService.hashPassword(finPw),
      this.authService.hashPassword(supPw),
    ]);

    const { team, adminUser, finUser, supUser } = await this.prisma.$transaction(async (tx) => {
      const [adminRole, finRole, supRole] = await Promise.all([
        tx.role.upsert({ where: { name: 'ADMIN' }, update: {}, create: { name: 'ADMIN' } }),
        tx.role.upsert({ where: { name: 'FINANCE_ADMIN' }, update: {}, create: { name: 'FINANCE_ADMIN' } }),
        tx.role.upsert({ where: { name: 'SUPPORT_ADMIN' }, update: {}, create: { name: 'SUPPORT_ADMIN' } }),
      ]);

      const createdTeam = await tx.adminTeam.create({
        data: {
          code,
          name: body.name?.trim() || code,
          isActive: true,
        },
      });

      const createdAdmin = await tx.user.create({
        data: {
          uid: slug,
          email: `${slug}admin@zayran.club`,
          passwordHash: adminHash,
          roleId: adminRole.id,
          teamId: createdTeam.id,
          status: 'ACTIVE',
          twoFactorEnabled: true,
          profile: { create: { displayName: `${body.name || code} Admin`, vipTier: 'VIP5', country: 'AE' } },
          wallet: { create: { balance: 100000, locked: 0 } },
          referralCode: { create: { code: `REF_${code}` } },
        },
      });

      const createdFin = await tx.user.create({
        data: {
          uid: `${slug}finance`,
          email: `${slug}finance@zayran.club`,
          passwordHash: finHash,
          roleId: finRole.id,
          teamId: createdTeam.id,
          parentAdminId: createdAdmin.id,
          status: 'ACTIVE',
          twoFactorEnabled: true,
          profile: { create: { displayName: `${body.name || code} Finance Controller`, vipTier: 'VIP4', country: 'AE' } },
          wallet: { create: { balance: 25000, locked: 0 } },
        },
      });

      const createdSup = await tx.user.create({
        data: {
          uid: `${slug}support`,
          email: `${slug}support@zayran.club`,
          passwordHash: supHash,
          roleId: supRole.id,
          teamId: createdTeam.id,
          parentAdminId: createdAdmin.id,
          status: 'ACTIVE',
          twoFactorEnabled: true,
          profile: { create: { displayName: `${body.name || code} Support Lead`, vipTier: 'VIP3', country: 'AE' } },
          wallet: { create: { balance: 10000, locked: 0 } },
        },
      });

      await tx.adminTeam.update({
        where: { id: createdTeam.id },
        data: { ownerAdminId: createdAdmin.id },
      });

      return { team: createdTeam, adminUser: createdAdmin, finUser: createdFin, supUser: createdSup };
    });

    await this.writeLog(actor.sub, 'TEAM_CREATED', team.id, {
      code: team.code,
      adminUid: adminUser.uid,
      financeUid: finUser.uid,
      supportUid: supUser.uid,
    });

    return {
      team: { id: team.id, code: team.code, name: team.name, isActive: team.isActive },
      credentials: {
        admin: { uid: adminUser.uid, email: adminUser.email, password: body.adminPassword },
        finance: { uid: finUser.uid, email: finUser.email, password: finPw },
        support: { uid: supUser.uid, email: supUser.email, password: supPw },
      },
    };
  }

  async updateTeam(
    actor: AdminActor,
    id: string,
    body: { name?: string; isActive?: boolean; depositsEnabled?: boolean; withdrawalsEnabled?: boolean },
  ) {
    this.assertRoot(actor);
    const existing = await this.prisma.adminTeam.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Team not found');
    }
    const updated = await this.prisma.adminTeam.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name.trim() || existing.name } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      },
    });
    if (body.depositsEnabled !== undefined || body.withdrawalsEnabled !== undefined) {
      await this.saveBranchControls(actor, {
        [id]: {
          ...(body.depositsEnabled !== undefined ? { depositsEnabled: body.depositsEnabled } : {}),
          ...(body.withdrawalsEnabled !== undefined ? { withdrawalsEnabled: body.withdrawalsEnabled } : {}),
        },
      });
    }
    await this.writeLog(actor.sub, 'TEAM_UPDATED', id, body);
    const controls = await this.getBranchControls();
    const cfg = controls[id] || { depositsEnabled: true, withdrawalsEnabled: true };
    return { ...updated, ...cfg };
  }

  async getDashboardStats(actor: AdminActor) {
    const userWhere = this.getTeamUserWhere(actor);
    const teamId = this.isRoot(actor) ? null : this.requireTeamId(actor);
    const scopedUserFilter = this.isRoot(actor)
      ? {}
      : { user: { teamId: teamId as string, role: { name: { not: 'SUPER_ROOT_ADMIN' } } } };
    const scopedAdminLogFilter = this.isRoot(actor)
      ? {}
      : { admin: { teamId: teamId as string, role: { name: { not: 'SUPER_ROOT_ADMIN' } } } };

    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      bannedUsers,
      walletAgg,
      pendingDeposits,
      approvedDeposits,
      pendingWithdrawals,
      completedWithdrawals,
      totalGameRounds,
      gameResultAgg,
      games,
      recentLogs,
      recentDeposits,
      recentWithdrawals,
    ] = await Promise.all([
      this.prisma.user.count({ where: userWhere }),
      this.prisma.user.count({ where: { ...userWhere, status: 'ACTIVE' } }),
      this.prisma.user.count({ where: { ...userWhere, status: 'SUSPENDED' } }),
      this.prisma.user.count({ where: { ...userWhere, status: 'BANNED' } }),
      this.prisma.virtualWallet.aggregate({
        where: this.isRoot(actor)
          ? {}
          : { user: { teamId: actor.teamId as string, role: { name: { not: 'SUPER_ROOT_ADMIN' } } } },
        _sum: { balance: true },
      }),
      this.prisma.depositRequest.aggregate({
        where: { status: 'PENDING', ...scopedUserFilter },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.depositRequest.aggregate({
        where: { status: { in: ['APPROVED', 'COMPLETED'] }, ...scopedUserFilter },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.withdrawalRequest.aggregate({
        where: { status: 'PENDING', ...scopedUserFilter },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.withdrawalRequest.aggregate({
        where: { status: { in: ['APPROVED', 'COMPLETED'] }, ...scopedUserFilter },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.gameRound.count(),
      this.prisma.gameResult.aggregate({
        where: scopedUserFilter,
        _sum: { wager: true, payout: true },
        _count: { _all: true },
      }),
      this.prisma.game.findMany({ orderBy: { createdAt: 'asc' } }),
      this.prisma.adminLog.findMany({
        where: scopedAdminLogFilter,
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { admin: { select: { uid: true, email: true, profile: { select: { displayName: true } } } } },
      }),
      this.prisma.depositRequest.findMany({
        where: { status: 'PENDING', ...scopedUserFilter },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { uid: true, phone: true, profile: { select: { displayName: true } } } } },
      }),
      this.prisma.withdrawalRequest.findMany({
        where: { status: 'PENDING', ...scopedUserFilter },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { uid: true, phone: true, profile: { select: { displayName: true } } } } },
      }),
    ]);

    const totalWager = Number(gameResultAgg._sum.wager ?? 0);
    const totalPayout = Number(gameResultAgg._sum.payout ?? 0);

    return {
      totalUsers,
      activeUsers,
      suspendedUsers,
      bannedUsers,
      totalWalletBalance: Number(walletAgg._sum.balance ?? 0),
      pendingDepositsCount: pendingDeposits._count._all,
      pendingDepositsAmount: Number(pendingDeposits._sum.amount ?? 0),
      approvedDepositsCount: approvedDeposits._count._all,
      approvedDepositsAmount: Number(approvedDeposits._sum.amount ?? 0),
      pendingWithdrawalsCount: pendingWithdrawals._count._all,
      pendingWithdrawalsAmount: Number(pendingWithdrawals._sum.amount ?? 0),
      completedWithdrawalsCount: completedWithdrawals._count._all,
      completedWithdrawalsAmount: Number(completedWithdrawals._sum.amount ?? 0),
      totalGameRounds,
      totalBetsCount: gameResultAgg._count._all,
      totalWagerVolume: totalWager,
      totalPayoutVolume: totalPayout,
      grossGamingRevenue: Number((totalWager - totalPayout).toFixed(2)),
      activeGamesCount: games.filter((g) => g.isActive).length,
      totalGamesCount: games.length,
      roles: this.isRoot(actor)
        ? ['SUPER_ROOT_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN']
        : ['ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN'],
      recentLogs: recentLogs.map((l) => ({
        id: l.id,
        action: l.action,
        targetId: l.targetId,
        details: l.details,
        createdAt: l.createdAt,
        adminName: l.admin.profile?.displayName || l.admin.uid || l.admin.email,
      })),
      pendingDepositQueue: recentDeposits.map((d) => ({
        id: d.id,
        userId: d.userId,
        uid: d.user.uid,
        displayName: d.user.profile?.displayName || d.user.phone || d.user.uid,
        network: d.network,
        amount: Number(d.amount),
        status: d.status,
        createdAt: d.createdAt,
      })),
      pendingWithdrawalQueue: recentWithdrawals.map((w) => ({
        id: w.id,
        userId: w.userId,
        uid: w.user.uid,
        displayName: w.user.profile?.displayName || w.user.phone || w.user.uid,
        network: w.network,
        targetAddress: w.targetAddress,
        amount: Number(w.amount),
        status: w.status,
        createdAt: w.createdAt,
      })),
    };
  }

  async listUsers(actor: AdminActor, query?: { search?: string; status?: string; role?: string }) {
    const where: Prisma.UserWhereInput = { ...this.getTeamUserWhere(actor) };
    if (query?.status && query.status !== 'ALL') {
      where.status = query.status as UserStatus;
    }
    if (query?.role && query.role !== 'ALL') {
      if (!this.isRoot(actor) && query.role === 'SUPER_ROOT_ADMIN') {
        return [];
      }
      where.role = { name: query.role };
    }
    if (query?.search?.trim()) {
      const s = query.search.trim();
      where.OR = [
        { uid: { contains: s, mode: 'insensitive' } },
        { email: { contains: s, mode: 'insensitive' } },
        { phone: { contains: s, mode: 'insensitive' } },
        { profile: { displayName: { contains: s, mode: 'insensitive' } } },
      ];
    }

    const users = await this.prisma.user.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      include: {
        role: true,
        profile: true,
        wallet: true,
        referralCode: true,
        team: { select: { id: true, code: true, name: true } },
        _count: {
          select: {
            gameResults: true,
            depositRequests: true,
            withdrawRequests: true,
            referrals: true,
          },
        },
      },
    });

    return users.map((u) => ({
      id: u.id,
      uid: u.uid,
      email: u.email,
      phone: u.phone,
      status: u.status,
      role: u.role.name,
      teamId: u.teamId || null,
      teamCode: u.team?.code || null,
      teamName: u.team?.name || null,
      parentAdminId: u.parentAdminId || null,
      twoFactorEnabled: u.twoFactorEnabled,
      displayName: u.profile?.displayName || u.uid || 'Member',
      vipTier: u.profile?.vipTier || 'VIP0',
      country: u.profile?.country || 'IN',
      balance: Number(u.wallet?.balance ?? 0),
      locked: Number(u.wallet?.locked ?? 0),
      referralCode: u.referralCode?.code || null,
      stats: u._count,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    }));
  }

  async createUser(
    actor: AdminActor,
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
    this.assertRole(actor, ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN'], 'Only admins can create user accounts');
    if (!body.password || body.password.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters');
    }
    if (!body.phone?.trim() && !body.email?.trim() && !body.uid?.trim()) {
      throw new BadRequestException('Provide at least UID, phone, or email');
    }

    const roleName = body.role || 'PLAYER';
    if (!['PLAYER', 'ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN', 'SUPER_ADMIN'].includes(roleName)) {
      throw new BadRequestException('Invalid role specified');
    }
    if (!this.isRoot(actor) && !['PLAYER', 'FINANCE_ADMIN', 'SUPPORT_ADMIN'].includes(roleName)) {
      throw new ForbiddenException('Cannot assign this role');
    }

    const targetTeamId = this.isRoot(actor) ? body.teamId || null : this.requireTeamId(actor);
    let branchOwnerId: string | null = actor.sub;
    if (targetTeamId) {
      const teamRec = await this.prisma.adminTeam.findUnique({ where: { id: targetTeamId } });
      if (this.isRoot(actor) && !teamRec) throw new BadRequestException('Selected team does not exist');
      if (teamRec?.ownerAdminId && roleName !== 'ADMIN') {
        branchOwnerId = teamRec.ownerAdminId;
      } else if (roleName === 'ADMIN') {
        branchOwnerId = this.isRoot(actor) ? actor.sub : null;
      }
    }

    const uid = body.uid?.trim() || (await this.generateUniqueUid('ZC'));
    const cleanPhone = body.phone?.trim() || null;
    const cleanEmail = body.email?.trim().toLowerCase() || null;

    const dup = await this.prisma.user.findFirst({
      where: {
        OR: [
          { uid: { equals: uid, mode: 'insensitive' } },
          ...(cleanPhone ? [{ phone: cleanPhone }] : []),
          ...(cleanEmail ? [{ email: cleanEmail }] : []),
        ],
      },
      select: { uid: true, phone: true, email: true },
    });
    if (dup) {
      throw new BadRequestException('A user with this UID, phone, or email already exists');
    }

    const balance = Number(body.initialBalance ?? 10000);
    if (!Number.isFinite(balance) || balance < 0) {
      throw new BadRequestException('Initial balance must be zero or greater');
    }

    const role = await this.prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName, description: `${roleName} role` },
    });

    const passwordHash = await this.authService.hashPassword(body.password);

    const created = await this.prisma.user.create({
      data: {
        uid,
        phone: cleanPhone,
        email: cleanEmail,
        passwordHash,
        status: body.status || 'ACTIVE',
        roleId: role.id,
        teamId: targetTeamId,
        parentAdminId: branchOwnerId,
        profile: {
          create: {
            displayName: body.displayName?.trim() || uid,
            vipTier: body.vipTier || 'VIP0',
            country: body.country || 'IN',
          },
        },
        wallet: {
          create: {
            balance,
            locked: 0,
          },
        },
        referralCode: {
          create: {
            code: `${uid}${Math.floor(100 + Math.random() * 900)}`,
          },
        },
      },
      include: { role: true, profile: true, wallet: true, referralCode: true, team: true },
    });

    await this.writeLog(actor.sub, 'USER_CREATED', created.id, {
      uid: created.uid,
      role: created.role.name,
      teamId: created.teamId,
      balance,
    });

    return {
      id: created.id,
      uid: created.uid,
      email: created.email,
      phone: created.phone,
      status: created.status,
      role: created.role.name,
      teamId: created.teamId,
      teamCode: created.team?.code || null,
      teamName: created.team?.name || null,
      parentAdminId: created.parentAdminId || null,
      displayName: created.profile?.displayName,
      vipTier: created.profile?.vipTier,
      country: created.profile?.country,
      balance: Number(created.wallet?.balance ?? 0),
      locked: Number(created.wallet?.locked ?? 0),
      referralCode: created.referralCode?.code || null,
      createdAt: created.createdAt,
    };
  }

  async updateUser(
    actor: AdminActor,
    id: string,
    body: {
      status?: UserStatus;
      vipTier?: string;
      displayName?: string;
      country?: string;
      role?: string;
      twoFactorEnabled?: boolean;
    },
  ) {
    this.assertRole(actor, ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN']);
    const existing = await this.assertUserInScope(actor, id);
    this.assertCanManageTargetUser(actor, existing.role.name);

    if (body.status && !['ACTIVE', 'SUSPENDED', 'BANNED'].includes(body.status)) {
      throw new BadRequestException('Invalid status');
    }

    let nextRoleId = existing.roleId;
    if (body.role && body.role !== existing.role.name) {
      if (actor.role === 'SUPPORT_ADMIN') {
        throw new ForbiddenException('Support admins cannot change user roles');
      }
      if (!['PLAYER', 'ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN', 'SUPER_ADMIN'].includes(body.role)) {
        throw new BadRequestException('Invalid role specified');
      }
      if (!this.isRoot(actor) && !['PLAYER', 'FINANCE_ADMIN', 'SUPPORT_ADMIN'].includes(body.role)) {
        throw new ForbiddenException('Cannot assign this role');
      }
      const role = await this.prisma.role.upsert({
        where: { name: body.role },
        update: {},
        create: { name: body.role },
      });
      nextRoleId = role.id;
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        status: body.status ?? existing.status,
        roleId: nextRoleId,
        twoFactorEnabled: body.twoFactorEnabled ?? existing.twoFactorEnabled,
        profile: {
          upsert: {
            create: {
              displayName: body.displayName || existing.uid || 'Member',
              vipTier: body.vipTier || 'VIP0',
              country: body.country || 'IN',
            },
            update: {
              ...(body.displayName ? { displayName: body.displayName } : {}),
              ...(body.vipTier ? { vipTier: body.vipTier } : {}),
              ...(body.country ? { country: body.country } : {}),
            },
          },
        },
      },
      include: { role: true, profile: true, wallet: true },
    });

    await this.writeLog(actor.sub, 'USER_UPDATED', id, body);
    return {
      id: updated.id,
      uid: updated.uid,
      status: updated.status,
      role: updated.role.name,
      displayName: updated.profile?.displayName,
      vipTier: updated.profile?.vipTier,
      balance: Number(updated.wallet?.balance ?? 0),
    };
  }

  async adjustUserWallet(
    actor: AdminActor,
    userId: string,
    body: { type: 'CREDIT' | 'DEBIT'; amount: number; reason?: string },
  ) {
    this.assertRole(
      actor,
      ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN'],
      'Support admins cannot adjust wallet balances',
    );
    const target = await this.assertUserInScope(actor, userId);
    this.assertCanManageTargetUser(actor, target.role.name);

    if (body.type !== 'CREDIT' && body.type !== 'DEBIT') {
      throw new BadRequestException('Adjustment type must be CREDIT or DEBIT');
    }
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException('Adjustment amount must be greater than zero');
    }

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.virtualWallet.findUnique({ where: { userId } });
      if (!wallet) throw new NotFoundException('User wallet not found');

      const before = Number(wallet.balance);
      const after =
        body.type === 'CREDIT'
          ? Number((before + amount).toFixed(2))
          : Number((before - amount).toFixed(2));
      if (body.type === 'DEBIT') {
        const debited = await tx.virtualWallet.updateMany({
          where: { userId, balance: { gte: amount } },
          data: { balance: { decrement: amount } },
        });
        if (debited.count === 0) {
          throw new BadRequestException('Insufficient wallet balance for debit');
        }
      } else {
        await tx.virtualWallet.update({
          where: { userId },
          data: { balance: { increment: amount } },
        });
      }

      const updatedWallet = await tx.virtualWallet.findUnique({ where: { userId } });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          userId,
          type: 'ADMIN_ADJUSTMENT',
          amount: body.type === 'CREDIT' ? amount : -amount,
          balanceBefore: before,
          balanceAfter: Number(updatedWallet?.balance ?? after),
          referenceId: `ADM_ADJ_${crypto.randomBytes(8).toString('hex')}`,
          metadata: {
            adminId: actor.sub,
            direction: body.type,
            reason: body.reason || 'Admin manual adjustment',
          },
        },
      });

      await tx.adminLog.create({
        data: {
          adminId: actor.sub,
          action: `WALLET_${body.type}`,
          targetId: userId,
          details: {
            amount,
            before,
            after: Number(updatedWallet?.balance ?? after),
            reason: body.reason || 'Admin manual adjustment',
          },
        },
      });

      return {
        userId,
        balanceBefore: before,
        balanceAfter: Number(updatedWallet?.balance ?? after),
      };
    });
  }

  async resetUserPassword(actor: AdminActor, userId: string, newPassword: string) {
    this.assertRole(
      actor,
      ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN'],
      'Only admins can reset user passwords',
    );
    const target = await this.assertUserInScope(actor, userId);
    this.assertCanManageTargetUser(actor, target.role.name);
    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException('New password must be at least 6 characters');
    }
    const passwordHash = await this.authService.hashPassword(newPassword);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
    await this.writeLog(actor.sub, 'USER_PASSWORD_RESET', userId, { note: 'Password updated by admin' });
    return { updated: true };
  }

  async listDeposits(actor: AdminActor, status?: string) {
    const where: Prisma.DepositRequestWhereInput = {};
    if (!this.isRoot(actor)) {
      const teamId = this.requireTeamId(actor);
      where.user = { teamId, role: { name: { not: 'SUPER_ROOT_ADMIN' } } };
    }
    if (status && status !== 'ALL') {
      where.status = status as RequestStatus;
    }
    const rows = await this.prisma.depositRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            uid: true,
            phone: true,
            email: true,
            teamId: true,
            team: { select: { code: true, name: true } },
            profile: { select: { displayName: true, vipTier: true } },
            wallet: { select: { balance: true } },
          },
        },
      },
    });
    return rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      uid: r.user.uid,
      teamId: r.user.teamId || null,
      teamCode: r.user.team?.code || null,
      teamName: r.user.team?.name || null,
      displayName: r.user.profile?.displayName || r.user.phone || r.user.uid,
      phone: r.user.phone,
      vipTier: r.user.profile?.vipTier || 'VIP0',
      currentBalance: Number(r.user.wallet?.balance ?? 0),
      network: r.network,
      tokenContract: r.tokenContract,
      depositAddress: r.depositAddress,
      amount: Number(r.amount),
      txHash: r.txHash,
      status: r.status,
      isSandbox: r.isSandbox,
      adminNotes: r.adminNotes,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));
  }

  async approveDeposit(actor: AdminActor, id: string, body: { txHash?: string; adminNotes?: string }) {
    this.assertRole(
      actor,
      ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN'],
      'Support admins cannot approve deposits',
    );
    return this.prisma.$transaction(async (tx) => {
      const req = await tx.depositRequest.findUnique({
        where: { id },
        include: { user: { include: { role: true } } },
      });
      if (!req) throw new NotFoundException('Deposit request not found');
      if (!this.isRoot(actor)) {
        const teamId = this.requireTeamId(actor);
        if (req.user.role.name === 'SUPER_ROOT_ADMIN' || req.user.teamId !== teamId) {
          throw new NotFoundException('Deposit request not found');
        }
      }
      if (req.status !== 'PENDING') {
        throw new BadRequestException(`Deposit already ${req.status}`);
      }

      const wallet = await tx.virtualWallet.findUnique({ where: { userId: req.userId } });
      if (!wallet) throw new NotFoundException('User wallet not found');

      const creditAmount = Number(req.amount);
      const before = Number(wallet.balance);
      const txHash =
        body.txHash?.trim() || req.txHash || `0xSANDBOX_DEP_${crypto.randomBytes(8).toString('hex')}`;

      if (txHash !== req.txHash) {
        const dupTx = await tx.depositRequest.findFirst({ where: { txHash, id: { not: id } } });
        if (dupTx) throw new BadRequestException('Transaction hash already used');
      }

      const claimed = await tx.depositRequest.updateMany({
        where: { id, status: 'PENDING' },
        data: {
          status: 'APPROVED',
          txHash,
          adminNotes: body.adminNotes || 'Approved and credited by admin',
        },
      });
      if (claimed.count === 0) {
        throw new BadRequestException('Deposit has already been processed');
      }

      const updatedWallet = await tx.virtualWallet.update({
        where: { userId: req.userId },
        data: { balance: { increment: creditAmount } },
      });
      const after = Number(updatedWallet.balance);

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          userId: req.userId,
          type: 'DEMO_CREDIT_GRANT',
          amount: creditAmount,
          balanceBefore: before,
          balanceAfter: after,
          referenceId: `DEP_${req.id}`,
          metadata: { network: req.network, txHash, approvedBy: actor.sub },
        },
      });

      await tx.adminLog.create({
        data: {
          adminId: actor.sub,
          action: 'DEPOSIT_APPROVED',
          targetId: id,
          details: { userId: req.userId, amount: creditAmount, network: req.network, txHash },
        },
      });

      return { id, status: 'APPROVED', txHash, newBalance: after };
    });
  }

  async rejectDeposit(actor: AdminActor, id: string, body: { adminNotes?: string }) {
    this.assertRole(
      actor,
      ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN'],
      'Support admins cannot reject deposits',
    );
    const req = await this.prisma.depositRequest.findUnique({
      where: { id },
      include: { user: { include: { role: true } } },
    });
    if (!req) throw new NotFoundException('Deposit request not found');
    if (!this.isRoot(actor)) {
      const teamId = this.requireTeamId(actor);
      if (req.user.role.name === 'SUPER_ROOT_ADMIN' || req.user.teamId !== teamId) {
        throw new NotFoundException('Deposit request not found');
      }
    }
    if (req.status !== 'PENDING') {
      throw new BadRequestException(`Deposit already ${req.status}`);
    }

    const updated = await this.prisma.depositRequest.updateMany({
      where: { id, status: 'PENDING' },
      data: {
        status: 'REJECTED',
        adminNotes: body.adminNotes || 'Rejected by admin',
      },
    });
    if (updated.count === 0) {
      throw new BadRequestException('Deposit has already been processed');
    }
    await this.writeLog(actor.sub, 'DEPOSIT_REJECTED', id, {
      userId: req.userId,
      amount: Number(req.amount),
      reason: body.adminNotes || 'Rejected by admin',
    });
    return { id, status: 'REJECTED' };
  }

  async listWithdrawals(actor: AdminActor, status?: string) {
    const where: Prisma.WithdrawalRequestWhereInput = {};
    if (!this.isRoot(actor)) {
      const teamId = this.requireTeamId(actor);
      where.user = { teamId, role: { name: { not: 'SUPER_ROOT_ADMIN' } } };
    }
    if (status && status !== 'ALL') {
      where.status = status as RequestStatus;
    }
    const rows = await this.prisma.withdrawalRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            uid: true,
            phone: true,
            email: true,
            teamId: true,
            team: { select: { code: true, name: true } },
            profile: { select: { displayName: true, vipTier: true } },
            wallet: { select: { balance: true } },
          },
        },
      },
    });
    return rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      uid: r.user.uid,
      teamId: r.user.teamId || null,
      teamCode: r.user.team?.code || null,
      teamName: r.user.team?.name || null,
      displayName: r.user.profile?.displayName || r.user.phone || r.user.uid,
      phone: r.user.phone,
      vipTier: r.user.profile?.vipTier || 'VIP0',
      currentBalance: Number(r.user.wallet?.balance ?? 0),
      network: r.network,
      targetAddress: r.targetAddress,
      amount: Number(r.amount),
      txHash: r.txHash,
      status: r.status,
      isSandbox: r.isSandbox,
      approvedBy: r.approvedBy,
      adminNotes: r.adminNotes,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));
  }

  async approveWithdrawal(actor: AdminActor, id: string, body: { txHash?: string; adminNotes?: string }) {
    this.assertRole(
      actor,
      ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN'],
      'Support admins cannot approve withdrawals',
    );
    return this.prisma.$transaction(async (tx) => {
      const req = await tx.withdrawalRequest.findUnique({
        where: { id },
        include: { user: { include: { role: true } } },
      });
      if (!req) throw new NotFoundException('Withdrawal request not found');
      if (!this.isRoot(actor)) {
        const teamId = this.requireTeamId(actor);
        if (req.user.role.name === 'SUPER_ROOT_ADMIN' || req.user.teamId !== teamId) {
          throw new NotFoundException('Withdrawal request not found');
        }
      }
      if (req.status !== 'PENDING') {
        throw new BadRequestException(`Withdrawal already ${req.status}`);
      }

      const wallet = await tx.virtualWallet.findUnique({ where: { userId: req.userId } });
      if (!wallet) throw new NotFoundException('User wallet not found');

      const amount = Number(req.amount);
      const before = Number(wallet.balance);
      const txHash =
        body.txHash?.trim() || req.txHash || `0xSANDBOX_WDR_${crypto.randomBytes(8).toString('hex')}`;

      if (txHash !== req.txHash) {
        const dupTx = await tx.withdrawalRequest.findFirst({ where: { txHash, id: { not: id } } });
        if (dupTx) throw new BadRequestException('Transaction hash already used');
      }

      const claimed = await tx.withdrawalRequest.updateMany({
        where: { id, status: 'PENDING' },
        data: {
          status: 'COMPLETED',
          txHash,
          approvedBy: actor.sub,
          adminNotes: body.adminNotes || 'Approved and settled (sandbox)',
        },
      });
      if (claimed.count === 0) {
        throw new BadRequestException('Withdrawal has already been processed');
      }

      const debited = await tx.virtualWallet.updateMany({
        where: { userId: req.userId, balance: { gte: amount } },
        data: { balance: { decrement: amount } },
      });
      if (debited.count === 0) {
        throw new BadRequestException('User has insufficient balance for this withdrawal');
      }

      const nextLocked = Math.max(0, Number((Number(wallet.locked) - amount).toFixed(2)));
      const updatedWallet = await tx.virtualWallet.update({
        where: { userId: req.userId },
        data: { locked: nextLocked },
      });
      const after = Number(updatedWallet.balance);

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          userId: req.userId,
          type: 'ADMIN_ADJUSTMENT',
          amount: -amount,
          balanceBefore: before,
          balanceAfter: after,
          referenceId: `WDR_${req.id}`,
          metadata: { network: req.network, targetAddress: req.targetAddress, txHash, approvedBy: actor.sub },
        },
      });

      await tx.adminLog.create({
        data: {
          adminId: actor.sub,
          action: 'WITHDRAWAL_APPROVED',
          targetId: id,
          details: { userId: req.userId, amount, network: req.network, txHash },
        },
      });

      return { id, status: 'COMPLETED', txHash, newBalance: after };
    });
  }

  async rejectWithdrawal(actor: AdminActor, id: string, body: { adminNotes?: string }) {
    this.assertRole(
      actor,
      ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN'],
      'Support admins cannot reject withdrawals',
    );
    return this.prisma.$transaction(async (tx) => {
      const req = await tx.withdrawalRequest.findUnique({
        where: { id },
        include: { user: { include: { role: true } } },
      });
      if (!req) throw new NotFoundException('Withdrawal request not found');
      if (!this.isRoot(actor)) {
        const teamId = this.requireTeamId(actor);
        if (req.user.role.name === 'SUPER_ROOT_ADMIN' || req.user.teamId !== teamId) {
          throw new NotFoundException('Withdrawal request not found');
        }
      }
      if (req.status !== 'PENDING') {
        throw new BadRequestException(`Withdrawal already ${req.status}`);
      }

      const claimed = await tx.withdrawalRequest.updateMany({
        where: { id, status: 'PENDING' },
        data: {
          status: 'REJECTED',
          approvedBy: actor.sub,
          adminNotes: body.adminNotes || 'Rejected by admin',
        },
      });
      if (claimed.count === 0) {
        throw new BadRequestException('Withdrawal has already been processed');
      }

      const wallet = await tx.virtualWallet.findUnique({ where: { userId: req.userId } });
      if (wallet && Number(wallet.locked) > 0) {
        const nextLocked = Math.max(0, Number((Number(wallet.locked) - Number(req.amount)).toFixed(2)));
        await tx.virtualWallet.update({
          where: { userId: req.userId },
          data: { locked: nextLocked },
        });
      }

      await tx.adminLog.create({
        data: {
          adminId: actor.sub,
          action: 'WITHDRAWAL_REJECTED',
          targetId: id,
          details: {
            userId: req.userId,
            amount: Number(req.amount),
            reason: body.adminNotes || 'Rejected by admin',
          },
        },
      });

      return { id, status: 'REJECTED' };
    });
  }

  async listGames() {
    const games = await this.prisma.game.findMany({
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { rounds: true } } },
    });
    return games.map((g) => ({
      id: g.id,
      type: g.type,
      name: g.name,
      description: g.description,
      isActive: g.isActive,
      minWager: Number(g.minWager),
      maxWager: Number(g.maxWager),
      config: g.config || {},
      roundsCount: g._count.rounds,
      updatedAt: g.updatedAt,
    }));
  }

  async updateGame(
    actor: AdminActor,
    id: string,
    body: {
      name?: string;
      description?: string;
      isActive?: boolean;
      minWager?: number;
      maxWager?: number;
      config?: Record<string, unknown>;
    },
  ) {
    this.assertRole(
      actor,
      ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN'],
      'Only admins can modify game configurations',
    );
    const existing = await this.prisma.game.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Game not found');

    const nextMin = body.minWager !== undefined ? Number(body.minWager) : Number(existing.minWager);
    const nextMax = body.maxWager !== undefined ? Number(body.maxWager) : Number(existing.maxWager);
    if (!Number.isFinite(nextMin) || nextMin <= 0 || !Number.isFinite(nextMax) || nextMax < nextMin) {
      throw new BadRequestException('Invalid min/max wager limits');
    }

    const prevConfig = (existing.config as Record<string, unknown>) || {};
    const mergedConfig = body.config ? { ...prevConfig, ...body.config } : prevConfig;

    const updated = await this.prisma.game.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        ...(body.minWager !== undefined ? { minWager: nextMin } : {}),
        ...(body.maxWager !== undefined ? { maxWager: nextMax } : {}),
        config: mergedConfig as Prisma.InputJsonValue,
      },
    });

    await this.writeLog(actor.sub, 'GAME_UPDATED', id, {
      type: updated.type,
      isActive: updated.isActive,
      minWager: Number(updated.minWager),
      maxWager: Number(updated.maxWager),
    });

    return {
      id: updated.id,
      type: updated.type,
      name: updated.name,
      description: updated.description,
      isActive: updated.isActive,
      minWager: Number(updated.minWager),
      maxWager: Number(updated.maxWager),
      config: updated.config,
    };
  }

  async listGameHistory(actor: AdminActor, gameType?: string) {
    const where: Prisma.GameResultWhereInput = {};
    if (!this.isRoot(actor)) {
      const teamId = this.requireTeamId(actor);
      where.user = { teamId, role: { name: { not: 'SUPER_ROOT_ADMIN' } } };
    }
    if (gameType && gameType !== 'ALL') {
      where.round = { game: { type: gameType as GameType } };
    }
    const results = await this.prisma.gameResult.findMany({
      where,
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { uid: true, profile: { select: { displayName: true } } } },
        round: { include: { game: { select: { type: true, name: true } } } },
      },
    });
    return results.map((r) => ({
      id: r.id,
      roundId: r.roundId,
      roundNumber: r.round.roundNumber.toString(),
      gameType: r.round.game.type,
      gameName: r.round.game.name,
      uid: r.user.uid,
      displayName: r.user.profile?.displayName || r.user.uid,
      wager: Number(r.wager),
      payout: Number(r.payout),
      multiplier: Number(r.multiplier),
      choice: r.choice,
      isWin: r.isWin,
      outcomeHash: r.round.outcomeHash,
      createdAt: r.createdAt,
    }));
  }

  async getPromotions() {
    const row = await this.prisma.systemSetting.findUnique({ where: { key: 'promotions_config' } });
    return (row?.value as Record<string, unknown>) || DEFAULT_PROMOTIONS_CONFIG;
  }

  async savePromotions(actor: AdminActor, value: Record<string, unknown>) {
    this.assertRole(
      actor,
      ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN'],
      'Only admins can modify promotions',
    );
    const saved = await this.prisma.systemSetting.upsert({
      where: { key: 'promotions_config' },
      update: { value: value as Prisma.InputJsonValue },
      create: { key: 'promotions_config', value: value as Prisma.InputJsonValue },
    });
    await this.writeLog(actor.sub, 'PROMOTIONS_UPDATED', 'promotions_config', { keys: Object.keys(value) });
    return saved.value;
  }

  async getSettings() {
    const [platformRow, popupRow] = await Promise.all([
      this.prisma.systemSetting.findUnique({ where: { key: 'platform_config' } }),
      this.prisma.systemSetting.findUnique({ where: { key: 'popup_config' } }),
    ]);
    return {
      platform: (platformRow?.value as Record<string, unknown>) || DEFAULT_PLATFORM_CONFIG,
      popup: (popupRow?.value as Record<string, unknown>) || DEFAULT_POPUP_CONFIG,
    };
  }

  async saveSettings(
    actor: AdminActor,
    payload: { platform?: Record<string, unknown>; popup?: Record<string, unknown> },
  ) {
    this.assertRole(
      actor,
      ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN'],
      'Support admins cannot modify platform settings',
    );
    if (actor.role === 'FINANCE_ADMIN' && payload.popup) {
      throw new ForbiddenException('Finance admins can only update payment limits');
    }
    if (payload.platform) {
      const valueToSave =
        actor.role === 'FINANCE_ADMIN'
          ? {
              ...((await this.getSettings()).platform || {}),
              ...(payload.platform.minDeposit !== undefined ? { minDeposit: payload.platform.minDeposit } : {}),
              ...(payload.platform.maxDeposit !== undefined ? { maxDeposit: payload.platform.maxDeposit } : {}),
              ...(payload.platform.dailyDepositLimit !== undefined ? { dailyDepositLimit: payload.platform.dailyDepositLimit } : {}),
              ...(payload.platform.minWithdrawal !== undefined ? { minWithdrawal: payload.platform.minWithdrawal } : {}),
              ...(payload.platform.maxWithdrawal !== undefined ? { maxWithdrawal: payload.platform.maxWithdrawal } : {}),
              ...(payload.platform.dailyWithdrawalCountLimit !== undefined ? { dailyWithdrawalCountLimit: payload.platform.dailyWithdrawalCountLimit } : {}),
              ...(payload.platform.withdrawalFeePercent !== undefined ? { withdrawalFeePercent: payload.platform.withdrawalFeePercent } : {}),
              ...(payload.platform.highRiskWithdrawalThreshold !== undefined ? { highRiskWithdrawalThreshold: payload.platform.highRiskWithdrawalThreshold } : {}),
            }
          : payload.platform;
      await this.prisma.systemSetting.upsert({
        where: { key: 'platform_config' },
        update: { value: valueToSave as Prisma.InputJsonValue },
        create: { key: 'platform_config', value: valueToSave as Prisma.InputJsonValue },
      });
    }
    if (payload.popup) {
      await this.prisma.systemSetting.upsert({
        where: { key: 'popup_config' },
        update: { value: payload.popup as Prisma.InputJsonValue },
        create: { key: 'popup_config', value: payload.popup as Prisma.InputJsonValue },
      });
    }
    await this.writeLog(actor.sub, 'SETTINGS_UPDATED', 'platform_config', {
      updatedPlatform: Boolean(payload.platform),
      updatedPopup: Boolean(payload.popup),
    });
    return this.getSettings();
  }

  async getPublicBootstrap() {
    const [games, promotions, settings] = await Promise.all([
      this.listGames().catch(() => []),
      this.getPromotions().catch(() => DEFAULT_PROMOTIONS_CONFIG),
      this.getSettings().catch(() => ({ platform: DEFAULT_PLATFORM_CONFIG, popup: DEFAULT_POPUP_CONFIG })),
    ]);
    return { games, promotions, ...settings };
  }

  async listAuditLogs(actor: AdminActor) {
    const where: Prisma.AdminLogWhereInput = this.isRoot(actor)
      ? {}
      : { admin: { teamId: this.requireTeamId(actor), role: { name: { not: 'SUPER_ROOT_ADMIN' } } } };
    const logs = await this.prisma.adminLog.findMany({
      where,
      take: 60,
      orderBy: { createdAt: 'desc' },
      include: {
        admin: { select: { uid: true, email: true, role: { select: { name: true } }, profile: { select: { displayName: true } } } },
      },
    });
    return logs.map((l) => ({
      id: l.id,
      action: l.action,
      targetId: l.targetId,
      details: l.details,
      createdAt: l.createdAt,
      adminUid: l.admin.uid,
      adminRole: l.admin.role.name,
      adminName: l.admin.profile?.displayName || l.admin.uid || l.admin.email,
    }));
  }

  async listSupportTickets(actor: AdminActor) {
    const where: Prisma.SupportTicketWhereInput = this.isRoot(actor)
      ? {}
      : { user: { teamId: this.requireTeamId(actor), role: { name: { not: 'SUPER_ROOT_ADMIN' } } } };
    const tickets = await this.prisma.supportTicket.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { uid: true, phone: true, profile: { select: { displayName: true } } } },
      },
    });
    return tickets.map((t) => ({
      id: t.id,
      userId: t.userId,
      uid: t.user.uid,
      displayName: t.user.profile?.displayName || t.user.phone || t.user.uid,
      subject: t.subject,
      message: t.message,
      status: t.status,
      reply: t.reply,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));
  }

  async replySupportTicket(actor: AdminActor, id: string, body: { reply: string; status?: string }) {
    this.assertRole(actor, ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN']);
    if (!body.reply?.trim()) {
      throw new BadRequestException('Reply message is required');
    }
    const existing = await this.prisma.supportTicket.findUnique({
      where: { id },
      include: { user: { include: { role: true } } },
    });
    if (!existing) throw new NotFoundException('Support ticket not found');
    if (!this.isRoot(actor)) {
      const teamId = this.requireTeamId(actor);
      if (existing.user.role.name === 'SUPER_ROOT_ADMIN' || existing.user.teamId !== teamId) {
        throw new NotFoundException('Support ticket not found');
      }
    }
    const nextStatus = body.status === 'OPEN' ? 'OPEN' : 'RESOLVED';
    const updated = await this.prisma.supportTicket.update({
      where: { id },
      data: {
        reply: body.reply.trim(),
        status: nextStatus,
      },
    });
    await this.writeLog(actor.sub, 'SUPPORT_TICKET_REPLIED', id, { status: updated.status });
    return updated;
  }

  async broadcastNotification(actor: AdminActor, body: { title: string; message: string; userId?: string }) {
    this.assertRole(actor, ['SUPER_ROOT_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN']);
    if (!body.title?.trim() || !body.message?.trim()) {
      throw new BadRequestException('Title and message are required');
    }
    if (body.userId) {
      await this.assertUserInScope(actor, body.userId);
      await this.prisma.notification.create({
        data: { userId: body.userId, title: body.title, message: body.message },
      });
      await this.writeLog(actor.sub, 'NOTIFICATION_SENT', body.userId, { title: body.title });
      return { sentCount: 1 };
    }
    const users = await this.prisma.user.findMany({
      where: this.getTeamUserWhere(actor),
      select: { id: true },
    });
    await this.prisma.notification.createMany({
      data: users.map((u) => ({ userId: u.id, title: body.title, message: body.message })),
    });
    await this.writeLog(actor.sub, 'NOTIFICATION_BROADCAST', this.isRoot(actor) ? 'ALL' : actor.teamCode || 'TEAM', {
      count: users.length,
      title: body.title,
    });
    return { sentCount: users.length };
  }
}
