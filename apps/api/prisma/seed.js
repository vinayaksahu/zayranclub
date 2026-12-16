const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const prisma = new PrismaClient();

const DUMMY_USERS = [
  { uid: 'ZC1001', phone: '9000000001', email: 'user1@zayran.demo', pw: 'Zayran@101', name: 'Aarav Sharma', vip: 'VIP3', country: 'IN', balance: 25400, status: 'ACTIVE' },
  { uid: 'ZC1002', phone: '9000000002', email: 'user2@zayran.demo', pw: 'Zayran@102', name: 'Zoya Khan', vip: 'VIP4', country: 'AE', balance: 48950, status: 'ACTIVE' },
  { uid: 'ZC1003', phone: '9000000003', email: 'user3@zayran.demo', pw: 'Zayran@103', name: 'Rohan Verma', vip: 'VIP1', country: 'IN', balance: 8250, status: 'ACTIVE' },
  { uid: 'ZC1004', phone: '9000000004', email: 'user4@zayran.demo', pw: 'Zayran@104', name: 'Meera Nair', vip: 'VIP2', country: 'IN', balance: 15750, status: 'ACTIVE' },
  { uid: 'ZC1005', phone: '9000000005', email: 'user5@zayran.demo', pw: 'Zayran@105', name: 'Kabir Patel', vip: 'VIP5', country: 'AE', balance: 84200, status: 'ACTIVE' },
  { uid: 'ZC1006', phone: '9000000006', email: 'user6@zayran.demo', pw: 'Zayran@106', name: 'Ananya Roy', vip: 'VIP2', country: 'IN', balance: 12300, status: 'ACTIVE' },
  { uid: 'ZC1007', phone: '9000000007', email: 'user7@zayran.demo', pw: 'Zayran@107', name: 'Vikram Singh', vip: 'VIP1', country: 'IN', balance: 4600, status: 'SUSPENDED' },
  { uid: 'ZC1008', phone: '9000000008', email: 'user8@zayran.demo', pw: 'Zayran@108', name: 'Fatima Al-Mansoor', vip: 'VIP4', country: 'AE', balance: 62100, status: 'ACTIVE' },
  { uid: 'ZC1009', phone: '9000000009', email: 'user9@zayran.demo', pw: 'Zayran@109', name: 'Dev Malhotra', vip: 'VIP0', country: 'IN', balance: 1950, status: 'ACTIVE' },
  { uid: 'ZC1010', phone: '9000000010', email: 'user10@zayran.demo', pw: 'Zayran@110', name: 'Sana Sheikh', vip: 'VIP1', country: 'IN', balance: 320, status: 'BANNED' },
];

const ADMIN_ACCOUNTS = [
  { uid: 'ADMIN01', phone: '9999990001', email: 'admin@zayran.club', pw: 'Admin@2026', name: 'Zayran Super Admin', role: 'SUPER_ADMIN', vip: 'VIP5', balance: 100000 },
  { uid: 'FINANCE01', phone: '9999990002', email: 'finance@zayran.club', pw: 'Finance@2026', name: 'Finance Controller', role: 'FINANCE_ADMIN', vip: 'VIP4', balance: 25000 },
  { uid: 'SUPPORT01', phone: '9999990003', email: 'support@zayran.club', pw: 'Support@2026', name: 'Support Lead', role: 'SUPPORT_ADMIN', vip: 'VIP3', balance: 10000 },
];

const GAMES_SEED = [
  {
    type: 'BIG_SMALL',
    name: 'Royal Big Small (Win Go)',
    description: '30s / 1m / 3m / 5m color & size prediction with 0-9 number balls',
    isActive: true,
    minWager: 10,
    maxWager: 25000,
    config: {
      slug: 'big-small',
      category: 'Lottery',
      rtp: 97.6,
      houseEdge: 2.4,
      bigSmallMultiplier: 1.96,
      numberMultiplier: 9.0,
      violetMultiplier: 4.5,
      intervals: ['30sec', '1Min', '3Min', '5Min'],
      provablyFairMode: 'CSPRNG_AUTO',
    },
  },
  {
    type: 'CRASH',
    name: 'Royal Ascent Crash',
    description: 'Real-time rising multiplier crash game up to 1000x',
    isActive: true,
    minWager: 10,
    maxWager: 20000,
    config: {
      slug: 'crash',
      category: 'Original',
      rtp: 97.0,
      houseEdge: 3.0,
      maxMultiplierCap: 1000,
      instantCrashPct: 3.0,
      tickSpeedMs: 80,
      provablyFairMode: 'CSPRNG_AUTO',
    },
  },
  {
    type: 'ANDAR_BAHAR',
    name: 'Dubai Andar Bahar',
    description: 'Classic 52-card CSPRNG joker matching table',
    isActive: true,
    minWager: 10,
    maxWager: 50000,
    config: {
      slug: 'andar-bahar',
      category: 'Casino',
      rtp: 96.5,
      houseEdge: 3.5,
      andarMultiplier: 1.9,
      baharMultiplier: 2.0,
      sideBetsEnabled: true,
      provablyFairMode: 'CSPRNG_AUTO',
    },
  },
  {
    type: 'MINES',
    name: 'Vault Mines',
    description: '5x5 progressive diamond minefield with customizable mine count',
    isActive: true,
    minWager: 10,
    maxWager: 15000,
    config: {
      slug: 'mines',
      category: 'Mines',
      rtp: 97.0,
      houseEdge: 3.0,
      minMines: 1,
      maxMines: 24,
      gridSize: 25,
      maxWinCap: 250000,
      provablyFairMode: 'CSPRNG_AUTO',
    },
  },
  {
    type: 'RUMMY',
    name: 'Royal Rummy',
    description: '13-card Points, Pool 101 & Deals Rummy demo tables',
    isActive: true,
    minWager: 20,
    maxWager: 25000,
    config: {
      slug: 'rummy',
      category: 'Rummy',
      rtp: 96.0,
      houseEdge: 4.0,
      rakePercent: 4.0,
      turnTimerSec: 30,
      modes: ['POINTS', 'POOL', 'DEALS'],
      provablyFairMode: 'CSPRNG_AUTO',
    },
  },
  {
    type: 'K3_LOTRE',
    name: 'K3 Lotre',
    description: '3-Dice sum, odd/even, and triple lottery draws',
    isActive: true,
    minWager: 10,
    maxWager: 10000,
    config: {
      slug: 'big-small',
      category: 'Lottery',
      rtp: 97.2,
      houseEdge: 2.8,
      intervals: ['1Min', '3Min', '5Min'],
      provablyFairMode: 'CSPRNG_AUTO',
    },
  },
  {
    type: 'FIVE_D_LOTRE',
    name: '5D Lotre',
    description: '5-digit positional number draw lottery',
    isActive: true,
    minWager: 10,
    maxWager: 10000,
    config: {
      slug: 'big-small',
      category: 'Lottery',
      rtp: 97.1,
      houseEdge: 2.9,
      intervals: ['1Min', '3Min', '5Min'],
      provablyFairMode: 'CSPRNG_AUTO',
    },
  },
];

async function upsertRole(name, description) {
  return prisma.role.upsert({
    where: { name },
    update: { description },
    create: { name, description },
  });
}

async function main() {
  console.log('Seeding ZayranClub database...');

  const roles = {
    PLAYER: await upsertRole('PLAYER', 'Standard player account'),
    SUPER_ADMIN: await upsertRole('SUPER_ADMIN', 'Full platform and security control'),
    ADMIN: await upsertRole('ADMIN', 'Operations & game administrator'),
    FINANCE_ADMIN: await upsertRole('FINANCE_ADMIN', 'Deposit, withdrawal & wallet approver'),
    SUPPORT_ADMIN: await upsertRole('SUPPORT_ADMIN', 'Customer support & user moderation'),
  };

  // Preserve existing primary test user (9399154277) if present
  const existingMain = await prisma.user.findUnique({ where: { phone: '9399154277' } });
  if (existingMain) {
    await prisma.user.update({
      where: { id: existingMain.id },
      data: { uid: existingMain.uid || 'ZC1000' },
    });
  }

  // Seed Admin accounts
  const seededAdmins = [];
  for (const adm of ADMIN_ACCOUNTS) {
    const passwordHash = await bcrypt.hash(adm.pw, 10);
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: adm.email }, { uid: adm.uid }, { phone: adm.phone }] },
    });
    let user;
    if (existing) {
      user = await prisma.user.update({
        where: { id: existing.id },
        data: {
          uid: adm.uid,
          email: adm.email,
          phone: adm.phone,
          passwordHash,
          roleId: roles[adm.role].id,
          status: 'ACTIVE',
          twoFactorEnabled: true,
        },
      });
    } else {
      user = await prisma.user.create({
        data: {
          uid: adm.uid,
          email: adm.email,
          phone: adm.phone,
          passwordHash,
          roleId: roles[adm.role].id,
          status: 'ACTIVE',
          twoFactorEnabled: true,
          profile: {
            create: { displayName: adm.name, vipTier: adm.vip, country: 'AE' },
          },
          wallet: {
            create: { balance: adm.balance, locked: 0 },
          },
          referralCode: {
            create: { code: `REF_${adm.uid}` },
          },
        },
      });
    }
    seededAdmins.push(user);
  }

  // Seed 10 Dummy Users
  const seededUsers = [];
  for (const u of DUMMY_USERS) {
    const passwordHash = await bcrypt.hash(u.pw, 10);
    const existing = await prisma.user.findFirst({
      where: { OR: [{ uid: u.uid }, { phone: u.phone }, { email: u.email }] },
    });
    let record;
    if (existing) {
      record = await prisma.user.update({
        where: { id: existing.id },
        data: {
          uid: u.uid,
          phone: u.phone,
          email: u.email,
          passwordHash,
          status: u.status,
          roleId: roles.PLAYER.id,
        },
      });
    } else {
      record = await prisma.user.create({
        data: {
          uid: u.uid,
          phone: u.phone,
          email: u.email,
          passwordHash,
          status: u.status,
          roleId: roles.PLAYER.id,
          profile: {
            create: { displayName: u.name, vipTier: u.vip, country: u.country },
          },
          wallet: {
            create: { balance: u.balance, locked: 0 },
          },
          referralCode: {
            create: { code: `ZAY${u.uid.slice(2)}${u.phone.slice(-3)}` },
          },
        },
      });
    }
    seededUsers.push(record);
  }

  // Seed Games
  const seededGames = [];
  for (const g of GAMES_SEED) {
    const game = await prisma.game.upsert({
      where: { type: g.type },
      update: {
        name: g.name,
        description: g.description,
        config: g.config,
      },
      create: g,
    });
    seededGames.push(game);
  }

  // Seed System Settings if not already present
  const defaultSettings = [
    {
      key: 'platform_config',
      value: {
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
      },
    },
    {
      key: 'popup_config',
      value: {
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
      },
    },
    {
      key: 'promotions_config',
      value: {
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
      },
    },
  ];

  for (const s of defaultSettings) {
    const exists = await prisma.systemSetting.findUnique({ where: { key: s.key } });
    if (!exists) {
      await prisma.systemSetting.create({ data: s });
    }
  }

  // Seed Sample Deposits & Withdrawals if none exist
  const depCount = await prisma.depositRequest.count();
  if (depCount === 0 && seededUsers.length >= 5) {
    await prisma.depositRequest.createMany({
      data: [
        {
          userId: seededUsers[0].id,
          network: 'TRC20',
          tokenContract: 'TXYZ_TESTNET_TRC20_USDT_CONTRACT',
          depositAddress: 'T_SANDBOX_9A82F1B0C4E122',
          amount: 5000,
          status: 'PENDING',
          isSandbox: true,
          adminNotes: 'Awaiting testnet confirmation',
        },
        {
          userId: seededUsers[1].id,
          network: 'BEP20',
          tokenContract: '0xTESTNET_BEP20_USDT_CONTRACT',
          depositAddress: '0xSANDBOX_441FA9C2801B99',
          amount: 12000,
          status: 'PENDING',
          isSandbox: true,
        },
        {
          userId: seededUsers[3].id,
          network: 'TRC20',
          tokenContract: 'TXYZ_TESTNET_TRC20_USDT_CONTRACT',
          depositAddress: 'T_SANDBOX_71C043E2991A02',
          amount: 2500,
          txHash: '0xSANDBOX_DEP_9012ABCD',
          status: 'APPROVED',
          isSandbox: true,
          adminNotes: 'Verified and credited',
        },
        {
          userId: seededUsers[4].id,
          network: 'BEP20',
          tokenContract: '0xTESTNET_BEP20_USDT_CONTRACT',
          depositAddress: '0xSANDBOX_18BB72C9403F11',
          amount: 25000,
          txHash: '0xSANDBOX_DEP_7781EFGH',
          status: 'COMPLETED',
          isSandbox: true,
          adminNotes: 'VIP5 instant credit',
        },
        {
          userId: seededUsers[6].id,
          network: 'TRC20',
          tokenContract: 'TXYZ_TESTNET_TRC20_USDT_CONTRACT',
          depositAddress: 'T_SANDBOX_55DE881A200C34',
          amount: 800,
          status: 'REJECTED',
          isSandbox: true,
          adminNotes: 'Duplicate sandbox request',
        },
      ],
    });
  }

  const wdrCount = await prisma.withdrawalRequest.count();
  if (wdrCount === 0 && seededUsers.length >= 5) {
    await prisma.withdrawalRequest.createMany({
      data: [
        {
          userId: seededUsers[1].id,
          network: 'TRC20',
          targetAddress: 'TUserTestnet99402ABC123',
          amount: 4500,
          status: 'PENDING',
          isSandbox: true,
        },
        {
          userId: seededUsers[4].id,
          network: 'BEP20',
          targetAddress: '0x9921FABC884012DE5501',
          amount: 28000,
          status: 'PENDING',
          isSandbox: true,
          adminNotes: 'High-value review',
        },
        {
          userId: seededUsers[0].id,
          network: 'TRC20',
          targetAddress: 'TUserTestnet55190XYZ884',
          amount: 1500,
          txHash: '0xSANDBOX_WDR_4421ZXCV',
          status: 'COMPLETED',
          isSandbox: true,
          approvedBy: seededAdmins[0].id,
          adminNotes: 'Settled on testnet',
        },
        {
          userId: seededUsers[9].id,
          network: 'BEP20',
          targetAddress: '0x0012BannedTestAddress',
          amount: 300,
          status: 'REJECTED',
          isSandbox: true,
          approvedBy: seededAdmins[0].id,
          adminNotes: 'Account banned due to abuse flag',
        },
      ],
    });
  }

  // Seed Sample Game Rounds & Results if none exist
  const roundCount = await prisma.gameRound.count();
  if (roundCount === 0 && seededGames.length >= 5 && seededUsers.length >= 5) {
    const sampleRounds = [
      { game: seededGames[0], user: seededUsers[0], wager: 500, payout: 980, mult: 1.96, choice: { pick: 'BIG' }, win: true },
      { game: seededGames[1], user: seededUsers[1], wager: 1000, payout: 2450, mult: 2.45, choice: { cashout: '2.45x' }, win: true },
      { game: seededGames[2], user: seededUsers[2], wager: 250, payout: 475, mult: 1.9, choice: { side: 'ANDAR' }, win: true },
      { game: seededGames[3], user: seededUsers[3], wager: 400, payout: 0, mult: 0, choice: { mines: 5, tiles: 3 }, win: false },
      { game: seededGames[4], user: seededUsers[4], wager: 1500, payout: 2925, mult: 1.95, choice: { mode: 'POINTS' }, win: true },
    ];
    for (const sr of sampleRounds) {
      const seed = crypto.randomBytes(16).toString('hex');
      const hash = crypto.createHmac('sha256', seed).update(JSON.stringify(sr.choice)).digest('hex');
      const round = await prisma.gameRound.create({
        data: {
          gameId: sr.game.id,
          serverSeed: seed,
          outcomeHash: hash,
          outcomeData: sr.choice,
          status: 'COMPLETED',
          endedAt: new Date(),
        },
      });
      await prisma.gameResult.create({
        data: {
          roundId: round.id,
          userId: sr.user.id,
          wager: sr.wager,
          payout: sr.payout,
          multiplier: sr.mult,
          choice: sr.choice,
          isWin: sr.win,
        },
      });
    }
  }

  // Seed Support Tickets & Admin Log if empty
  const ticketCount = await prisma.supportTicket.count();
  if (ticketCount === 0 && seededUsers.length >= 3) {
    await prisma.supportTicket.createMany({
      data: [
        {
          userId: seededUsers[0].id,
          subject: 'Sandbox TRC20 Deposit Confirmation',
          message: 'My testnet deposit of 5,000 ZC is pending approval.',
          status: 'OPEN',
        },
        {
          userId: seededUsers[2].id,
          subject: 'Invite Wheel Spin Missing',
          message: 'Referred 1 friend, checking when spin unlocks.',
          status: 'RESOLVED',
          reply: 'Your invite spin has been credited to Activity > Invite Wheel.',
        },
      ],
    });
  }

  const logCount = await prisma.adminLog.count();
  if (logCount === 0 && seededAdmins.length > 0) {
    await prisma.adminLog.create({
      data: {
        adminId: seededAdmins[0].id,
        action: 'SYSTEM_SEEDED',
        targetId: 'PLATFORM',
        details: { dummyUsers: DUMMY_USERS.length, adminAccounts: ADMIN_ACCOUNTS.length, games: GAMES_SEED.length },
      },
    });
  }

  console.log('Seed completed: 3 Admin accounts, 10 Dummy Users, 7 Games, Settings & Promotions.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
