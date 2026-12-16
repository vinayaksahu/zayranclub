import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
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

  async getDashboardStats() {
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
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { deletedAt: null, status: 'ACTIVE' } }),
      this.prisma.user.count({ where: { deletedAt: null, status: 'SUSPENDED' } }),
      this.prisma.user.count({ where: { deletedAt: null, status: 'BANNED' } }),
      this.prisma.virtualWallet.aggregate({ _sum: { balance: true } }),
      this.prisma.depositRequest.aggregate({
        where: { status: 'PENDING' },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.depositRequest.aggregate({
        where: { status: { in: ['APPROVED', 'COMPLETED'] } },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.withdrawalRequest.aggregate({
        where: { status: 'PENDING' },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.withdrawalRequest.aggregate({
        where: { status: { in: ['APPROVED', 'COMPLETED'] } },
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.gameRound.count(),
      this.prisma.gameResult.aggregate({
        _sum: { wager: true, payout: true },
        _count: { _all: true },
      }),
      this.prisma.game.findMany({ orderBy: { createdAt: 'asc' } }),
      this.prisma.adminLog.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { admin: { select: { uid: true, email: true, profile: { select: { displayName: true } } } } },
      }),
      this.prisma.depositRequest.findMany({
        where: { status: 'PENDING' },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { uid: true, phone: true, profile: { select: { displayName: true } } } } },
      }),
      this.prisma.withdrawalRequest.findMany({
        where: { status: 'PENDING' },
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
      roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN'],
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

  async listUsers(query?: { search?: string; status?: string; role?: string }) {
    const where: Prisma.UserWhereInput = { deletedAt: null };
    if (query?.status && query.status !== 'ALL') {
      where.status = query.status as UserStatus;
    }
    if (query?.role && query.role !== 'ALL') {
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
    adminId: string,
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
    },
  ) {
    if (!body.password || body.password.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters');
    }
    if (!body.phone && !body.email && !body.uid) {
      throw new BadRequestException('Provide at least UID, phone, or email');
    }

    const roleName = body.role || 'PLAYER';
    const role = await this.prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName, description: `${roleName} role` },
    });

    const count = await this.prisma.user.count();
    const uid = body.uid?.trim() || `ZC${1001 + count}`;
    const passwordHash = await this.authService.hashPassword(body.password);
    const balance = Number(body.initialBalance ?? 10000);

    const created = await this.prisma.user.create({
      data: {
        uid,
        phone: body.phone?.trim() || null,
        email: body.email?.trim().toLowerCase() || null,
        passwordHash,
        status: body.status || 'ACTIVE',
        roleId: role.id,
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
      include: { role: true, profile: true, wallet: true, referralCode: true },
    });

    await this.writeLog(adminId, 'USER_CREATED', created.id, {
      uid: created.uid,
      role: created.role.name,
      balance,
    });

    return {
      id: created.id,
      uid: created.uid,
      email: created.email,
      phone: created.phone,
      status: created.status,
      role: created.role.name,
      displayName: created.profile?.displayName,
      vipTier: created.profile?.vipTier,
      country: created.profile?.country,
      balance: Number(created.wallet?.balance ?? 0),
    };
  }

  async updateUser(
    adminId: string,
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
    const existing = await this.prisma.user.findUnique({
      where: { id },
      include: { role: true, profile: true },
    });
    if (!existing) throw new NotFoundException('User not found');

    let nextRoleId = existing.roleId;
    if (body.role && body.role !== existing.role.name) {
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

    await this.writeLog(adminId, 'USER_UPDATED', id, body);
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
    adminId: string,
    userId: string,
    body: { type: 'CREDIT' | 'DEBIT'; amount: number; reason?: string },
  ) {
    const amount = Number(body.amount);
    if (!amount || amount <= 0) {
      throw new BadRequestException('Adjustment amount must be greater than zero');
    }

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.virtualWallet.findUnique({ where: { userId } });
      if (!wallet) throw new NotFoundException('User wallet not found');

      const before = Number(wallet.balance);
      const after = body.type === 'CREDIT' ? before + amount : before - amount;
      if (after < 0) {
        throw new BadRequestException('Insufficient wallet balance for debit');
      }

      const updatedWallet = await tx.virtualWallet.update({
        where: { userId },
        data: { balance: after },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          userId,
          type: 'ADMIN_ADJUSTMENT',
          amount: body.type === 'CREDIT' ? amount : -amount,
          balanceBefore: before,
          balanceAfter: after,
          referenceId: `ADM_ADJ_${crypto.randomBytes(8).toString('hex')}`,
          metadata: {
            adminId,
            direction: body.type,
            reason: body.reason || 'Admin manual adjustment',
          },
        },
      });

      await tx.adminLog.create({
        data: {
          adminId,
          action: `WALLET_${body.type}`,
          targetId: userId,
          details: { amount, before, after, reason: body.reason || 'Admin manual adjustment' },
        },
      });

      return {
        userId,
        balanceBefore: before,
        balanceAfter: Number(updatedWallet.balance),
      };
    });
  }

  async resetUserPassword(adminId: string, userId: string, newPassword: string) {
    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException('New password must be at least 6 characters');
    }
    const passwordHash = await this.authService.hashPassword(newPassword);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
    await this.writeLog(adminId, 'USER_PASSWORD_RESET', userId, { note: 'Password updated by admin' });
    return { updated: true };
  }

  async listDeposits(status?: string) {
    const where: Prisma.DepositRequestWhereInput = {};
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

  async approveDeposit(adminId: string, id: string, body: { txHash?: string; adminNotes?: string }) {
    return this.prisma.$transaction(async (tx) => {
      const req = await tx.depositRequest.findUnique({ where: { id } });
      if (!req) throw new NotFoundException('Deposit request not found');
      if (req.status !== 'PENDING') {
        throw new BadRequestException(`Deposit already ${req.status}`);
      }

      const wallet = await tx.virtualWallet.findUnique({ where: { userId: req.userId } });
      if (!wallet) throw new NotFoundException('User wallet not found');

      const creditAmount = Number(req.amount);
      const before = Number(wallet.balance);
      const after = before + creditAmount;
      const txHash =
        body.txHash?.trim() || req.txHash || `0xSANDBOX_DEP_${crypto.randomBytes(8).toString('hex')}`;

      const updatedReq = await tx.depositRequest.update({
        where: { id },
        data: {
          status: 'APPROVED',
          txHash,
          adminNotes: body.adminNotes || 'Approved and credited by admin',
        },
      });

      await tx.virtualWallet.update({
        where: { userId: req.userId },
        data: { balance: after },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          userId: req.userId,
          type: 'DEMO_CREDIT_GRANT',
          amount: creditAmount,
          balanceBefore: before,
          balanceAfter: after,
          referenceId: `DEP_${req.id}`,
          metadata: { network: req.network, txHash, approvedBy: adminId },
        },
      });

      await tx.adminLog.create({
        data: {
          adminId,
          action: 'DEPOSIT_APPROVED',
          targetId: id,
          details: { userId: req.userId, amount: creditAmount, network: req.network, txHash },
        },
      });

      return { id: updatedReq.id, status: updatedReq.status, txHash, newBalance: after };
    });
  }

  async rejectDeposit(adminId: string, id: string, body: { adminNotes?: string }) {
    const req = await this.prisma.depositRequest.findUnique({ where: { id } });
    if (!req) throw new NotFoundException('Deposit request not found');
    if (req.status !== 'PENDING') {
      throw new BadRequestException(`Deposit already ${req.status}`);
    }

    const updated = await this.prisma.depositRequest.update({
      where: { id },
      data: {
        status: 'REJECTED',
        adminNotes: body.adminNotes || 'Rejected by admin',
      },
    });
    await this.writeLog(adminId, 'DEPOSIT_REJECTED', id, {
      userId: req.userId,
      amount: Number(req.amount),
      reason: updated.adminNotes,
    });
    return { id: updated.id, status: updated.status };
  }

  async listWithdrawals(status?: string) {
    const where: Prisma.WithdrawalRequestWhereInput = {};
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

  async approveWithdrawal(adminId: string, id: string, body: { txHash?: string; adminNotes?: string }) {
    return this.prisma.$transaction(async (tx) => {
      const req = await tx.withdrawalRequest.findUnique({ where: { id } });
      if (!req) throw new NotFoundException('Withdrawal request not found');
      if (req.status !== 'PENDING') {
        throw new BadRequestException(`Withdrawal already ${req.status}`);
      }

      const wallet = await tx.virtualWallet.findUnique({ where: { userId: req.userId } });
      if (!wallet) throw new NotFoundException('User wallet not found');

      const amount = Number(req.amount);
      const before = Number(wallet.balance);
      if (before < amount) {
        throw new BadRequestException('User has insufficient balance for this withdrawal');
      }
      const after = before - amount;
      const txHash =
        body.txHash?.trim() || req.txHash || `0xSANDBOX_WDR_${crypto.randomBytes(8).toString('hex')}`;

      const updated = await tx.withdrawalRequest.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          txHash,
          approvedBy: adminId,
          adminNotes: body.adminNotes || 'Approved and settled (sandbox)',
        },
      });

      await tx.virtualWallet.update({
        where: { userId: req.userId },
        data: { balance: after },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          userId: req.userId,
          type: 'ADMIN_ADJUSTMENT',
          amount: -amount,
          balanceBefore: before,
          balanceAfter: after,
          referenceId: `WDR_${req.id}`,
          metadata: { network: req.network, targetAddress: req.targetAddress, txHash, approvedBy: adminId },
        },
      });

      await tx.adminLog.create({
        data: {
          adminId,
          action: 'WITHDRAWAL_APPROVED',
          targetId: id,
          details: { userId: req.userId, amount, network: req.network, txHash },
        },
      });

      return { id: updated.id, status: updated.status, txHash, newBalance: after };
    });
  }

  async rejectWithdrawal(adminId: string, id: string, body: { adminNotes?: string }) {
    const req = await this.prisma.withdrawalRequest.findUnique({ where: { id } });
    if (!req) throw new NotFoundException('Withdrawal request not found');
    if (req.status !== 'PENDING') {
      throw new BadRequestException(`Withdrawal already ${req.status}`);
    }

    const updated = await this.prisma.withdrawalRequest.update({
      where: { id },
      data: {
        status: 'REJECTED',
        approvedBy: adminId,
        adminNotes: body.adminNotes || 'Rejected by admin',
      },
    });
    await this.writeLog(adminId, 'WITHDRAWAL_REJECTED', id, {
      userId: req.userId,
      amount: Number(req.amount),
      reason: updated.adminNotes,
    });
    return { id: updated.id, status: updated.status };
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
    adminId: string,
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
    const existing = await this.prisma.game.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Game not found');

    const prevConfig = (existing.config as Record<string, unknown>) || {};
    const mergedConfig = body.config ? { ...prevConfig, ...body.config } : prevConfig;

    const updated = await this.prisma.game.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        ...(body.minWager !== undefined ? { minWager: Number(body.minWager) } : {}),
        ...(body.maxWager !== undefined ? { maxWager: Number(body.maxWager) } : {}),
        config: mergedConfig as Prisma.InputJsonValue,
      },
    });

    await this.writeLog(adminId, 'GAME_UPDATED', id, {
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

  async listGameHistory(gameType?: string) {
    const where: Prisma.GameResultWhereInput = {};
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

  async savePromotions(adminId: string, value: Record<string, unknown>) {
    const saved = await this.prisma.systemSetting.upsert({
      where: { key: 'promotions_config' },
      update: { value: value as Prisma.InputJsonValue },
      create: { key: 'promotions_config', value: value as Prisma.InputJsonValue },
    });
    await this.writeLog(adminId, 'PROMOTIONS_UPDATED', 'promotions_config', { keys: Object.keys(value) });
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
    adminId: string,
    payload: { platform?: Record<string, unknown>; popup?: Record<string, unknown> },
  ) {
    if (payload.platform) {
      await this.prisma.systemSetting.upsert({
        where: { key: 'platform_config' },
        update: { value: payload.platform as Prisma.InputJsonValue },
        create: { key: 'platform_config', value: payload.platform as Prisma.InputJsonValue },
      });
    }
    if (payload.popup) {
      await this.prisma.systemSetting.upsert({
        where: { key: 'popup_config' },
        update: { value: payload.popup as Prisma.InputJsonValue },
        create: { key: 'popup_config', value: payload.popup as Prisma.InputJsonValue },
      });
    }
    await this.writeLog(adminId, 'SETTINGS_UPDATED', 'platform_config', {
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

  async listAuditLogs() {
    const logs = await this.prisma.adminLog.findMany({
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

  async listSupportTickets() {
    const tickets = await this.prisma.supportTicket.findMany({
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

  async replySupportTicket(adminId: string, id: string, body: { reply: string; status?: string }) {
    const updated = await this.prisma.supportTicket.update({
      where: { id },
      data: {
        reply: body.reply,
        status: body.status || 'RESOLVED',
      },
    });
    await this.writeLog(adminId, 'SUPPORT_TICKET_REPLIED', id, { status: updated.status });
    return updated;
  }

  async broadcastNotification(adminId: string, body: { title: string; message: string; userId?: string }) {
    if (!body.title || !body.message) {
      throw new BadRequestException('Title and message are required');
    }
    if (body.userId) {
      await this.prisma.notification.create({
        data: { userId: body.userId, title: body.title, message: body.message },
      });
      await this.writeLog(adminId, 'NOTIFICATION_SENT', body.userId, { title: body.title });
      return { sentCount: 1 };
    }
    const users = await this.prisma.user.findMany({ where: { deletedAt: null }, select: { id: true } });
    await this.prisma.notification.createMany({
      data: users.map((u) => ({ userId: u.id, title: body.title, message: body.message })),
    });
    await this.writeLog(adminId, 'NOTIFICATION_BROADCAST', 'ALL', { count: users.length, title: body.title });
    return { sentCount: users.length };
  }
}
