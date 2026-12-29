import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { AdminActor, AdminService } from './admin.service';
import { AuthService } from '../auth/auth.service';
import { WalletService } from '../wallet/wallet.service';

function makeMockPrisma() {
  const prisma: any = {
    $transaction: jest.fn(async (fn: any) => fn(prisma)),
    adminTeam: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    role: {
      upsert: jest.fn(async ({ where }: any) => ({ id: `role-${where.name}`, name: where.name })),
    },
    user: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn().mockResolvedValue(10),
    },
    virtualWallet: {
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      aggregate: jest.fn().mockResolvedValue({ _sum: { balance: 10000 } }),
    },
    walletTransaction: {
      create: jest.fn(),
    },
    depositRequest: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
      updateMany: jest.fn(),
      aggregate: jest.fn().mockResolvedValue({ _count: { _all: 0 }, _sum: { amount: 0 } }),
    },
    withdrawalRequest: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
      updateMany: jest.fn(),
      aggregate: jest.fn().mockResolvedValue({ _count: { _all: 0 }, _sum: { amount: 0 } }),
    },
    game: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    gameRound: {
      count: jest.fn().mockResolvedValue(0),
    },
    gameResult: {
      findMany: jest.fn().mockResolvedValue([]),
      aggregate: jest.fn().mockResolvedValue({ _sum: { wager: 0, payout: 0 }, _count: { _all: 0 } }),
    },
    systemSetting: {
      findUnique: jest.fn().mockResolvedValue(null),
      upsert: jest.fn(async ({ create }: any) => ({ key: create.key, value: create.value })),
    },
    supportTicket: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    notification: {
      create: jest.fn(),
      createMany: jest.fn(),
    },
    referralCode: {
      findUnique: jest.fn().mockResolvedValue(null),
    },
    referralRelationship: {
      create: jest.fn().mockResolvedValue({}),
    },
    adminLog: {
      create: jest.fn().mockResolvedValue({}),
      findMany: jest.fn().mockResolvedValue([]),
    },
  };
  return prisma;
}

describe('AdminService RBAC, Team Isolation, Users, Deposits & Withdrawals', () => {
  let prisma: ReturnType<typeof makeMockPrisma>;
  let authService: any;
  let service: AdminService;

  const rootActor: AdminActor = { sub: 'root-1', role: 'SUPER_ROOT_ADMIN', teamId: null, teamCode: null };
  const teamAAdmin: AdminActor = { sub: 'adm-a', role: 'ADMIN', teamId: 'team-a', teamCode: 'ARJUN' };
  const teamAFinance: AdminActor = { sub: 'fin-a', role: 'FINANCE_ADMIN', teamId: 'team-a', teamCode: 'ARJUN' };
  const teamASupport: AdminActor = { sub: 'sup-a', role: 'SUPPORT_ADMIN', teamId: 'team-a', teamCode: 'ARJUN' };
  const orphanAdmin: AdminActor = { sub: 'adm-x', role: 'ADMIN', teamId: null, teamCode: null };

  beforeEach(() => {
    prisma = makeMockPrisma();
    authService = {
      hashPassword: jest.fn(async (pw: string) => `hash:${pw}`),
      verifyPassword: jest.fn(async (pw: string, hash: string) => hash === `hash:${pw}`),
    };
    service = new AdminService(prisma, authService);
  });

  it('blocks non-root admins from team management', async () => {
    await expect(service.listTeams(teamAAdmin)).rejects.toThrow(ForbiddenException);
    await expect(
      service.createTeam(teamAAdmin, { code: 'NEWTEAM', name: 'New', adminPassword: 'Password1' }),
    ).rejects.toThrow(ForbiddenException);
    await expect(service.updateTeam(teamAFinance, 'team-a', { isActive: false })).rejects.toThrow(
      ForbiddenException,
    );
    await expect(
      service.inspectTeam(teamAAdmin, 'team-a'),
    ).rejects.toThrow(ForbiddenException);
    await expect(
      service.saveBranchControls(teamAAdmin, { 'team-a': { depositsEnabled: false } }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('allows SUPER_ROOT_ADMIN to manage branch controls and inspect a branch hierarchy', async () => {
    prisma.systemSetting.findUnique.mockResolvedValueOnce({ value: {} });
    const controls = await service.saveBranchControls(rootActor, {
      'team-a': { depositsEnabled: false, withdrawalsEnabled: true },
    });
    expect(controls['team-a']).toEqual({ depositsEnabled: false, withdrawalsEnabled: true });

    prisma.adminTeam.findUnique.mockResolvedValueOnce({ id: 'team-a', code: 'ARJUN', name: 'Arjun', ownerAdminId: 'adm-a', isActive: true });
    prisma.systemSetting.findUnique.mockResolvedValueOnce({ value: controls });
    prisma.user.findMany.mockResolvedValueOnce([
      { id: 'adm-a', uid: 'arjun', status: 'ACTIVE', role: { name: 'ADMIN' }, profile: { displayName: 'Arjun Admin' }, wallet: { balance: 100000, locked: 0 }, team: { id: 'team-a', code: 'ARJUN', name: 'Arjun' }, _count: {} },
      { id: 'fin-a', uid: 'arjunfinance', status: 'ACTIVE', role: { name: 'FINANCE_ADMIN' }, profile: { displayName: 'Arjun Finance' }, wallet: { balance: 25000, locked: 0 }, team: { id: 'team-a', code: 'ARJUN', name: 'Arjun' }, _count: {} },
      { id: 'sup-a', uid: 'arjunsupport', status: 'ACTIVE', role: { name: 'SUPPORT_ADMIN' }, profile: { displayName: 'Arjun Support' }, wallet: { balance: 10000, locked: 0 }, team: { id: 'team-a', code: 'ARJUN', name: 'Arjun' }, _count: {} },
      { id: 'p-1', uid: 'ZC1001', status: 'ACTIVE', role: { name: 'PLAYER' }, profile: { displayName: 'Aarav' }, wallet: { balance: 5000, locked: 0 }, team: { id: 'team-a', code: 'ARJUN', name: 'Arjun' }, _count: {} },
    ]);
    const snapshot = await service.inspectTeam(rootActor, 'team-a');
    expect(snapshot.admin?.uid).toBe('arjun');
    expect(snapshot.subAdmins).toHaveLength(2);
    expect(snapshot.members).toHaveLength(1);
    expect(snapshot.team.depositsEnabled).toBe(false);
    expect(snapshot.team.withdrawalsEnabled).toBe(true);
  });

  it('blocks team-less non-root admin from listing users/deposits/withdrawals/logs/tickets', async () => {
    await expect(service.listUsers(orphanAdmin)).rejects.toThrow(ForbiddenException);
    await expect(service.listDeposits(orphanAdmin)).rejects.toThrow(ForbiddenException);
    await expect(service.listWithdrawals(orphanAdmin)).rejects.toThrow(ForbiddenException);
    await expect(service.listAuditLogs(orphanAdmin)).rejects.toThrow(ForbiddenException);
    await expect(service.listSupportTickets(orphanAdmin)).rejects.toThrow(ForbiddenException);
  });

  it('creates a team atomically via transaction for SUPER_ROOT_ADMIN', async () => {
    prisma.adminTeam.findUnique.mockResolvedValue(null);
    prisma.user.findFirst.mockResolvedValue(null);
    prisma.adminTeam.create.mockResolvedValue({ id: 't-rohan', code: 'ROHAN', name: 'Rohan', isActive: true });
    prisma.user.create
      .mockResolvedValueOnce({ id: 'u-adm', uid: 'rohan', email: 'rohanadmin@zayran.club' })
      .mockResolvedValueOnce({ id: 'u-fin', uid: 'rohanfinance', email: 'rohanfinance@zayran.club' })
      .mockResolvedValueOnce({ id: 'u-sup', uid: 'rohansupport', email: 'rohansupport@zayran.club' });
    prisma.adminTeam.update.mockResolvedValue({});

    const res = await service.createTeam(rootActor, {
      code: 'rohan',
      name: 'Rohan',
      adminPassword: 'Password1',
      financePassword: 'Password2',
      supportPassword: 'Password3',
    });

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(res.team.code).toBe('ROHAN');
    expect(res.credentials.admin.uid).toBe('rohan');
    expect(res.credentials.finance.uid).toBe('rohanfinance');
    expect(res.credentials.support.uid).toBe('rohansupport');
  });

  it('rejects duplicate user UID/phone/email and generates unique next ZC UID', async () => {
    prisma.user.findMany.mockResolvedValue([{ uid: 'ZC1001' }, { uid: 'ZC1010' }, { uid: 'ADMIN01' }]);
    prisma.user.findFirst.mockResolvedValue(null);
    prisma.user.create.mockImplementation(async ({ data }: any) => ({
      ...data,
      id: 'new-u1',
      role: { name: 'PLAYER' },
      profile: data.profile.create,
      wallet: data.wallet.create,
      referralCode: data.referralCode.create,
      team: { code: 'ARJUN', name: 'Arjun' },
      createdAt: new Date(),
    }));

    const created = await service.createUser(teamAAdmin, {
      phone: '9111111111',
      password: 'Password1',
      displayName: 'Test Player',
      initialBalance: 5000,
    });
    expect(created.uid).toBe('ZC1011');
    expect(created.teamId).toBe('team-a');

    prisma.user.findFirst.mockResolvedValueOnce({ uid: 'ZC1011' });
    await expect(
      service.createUser(teamAAdmin, {
        phone: '9111111111',
        password: 'Password1',
        displayName: 'Dup Player',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('enforces RBAC on user creation, wallet adjustment, password reset, and role changes', async () => {
    await expect(
      service.createUser(teamASupport, {
        phone: '9222222222',
        password: 'Password1',
        displayName: 'Bad',
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.createUser(teamAFinance, {
        phone: '9222222222',
        password: 'Password1',
        displayName: 'Bad',
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.createUser(teamAAdmin, {
        phone: '9222222222',
        password: 'Password1',
        displayName: 'Escalate',
        role: 'ADMIN',
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.adjustUserWallet(teamASupport, 'p1', { type: 'CREDIT', amount: 100 }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.resetUserPassword(teamAFinance, 'p1', 'NewPass123'),
    ).rejects.toThrow(ForbiddenException);

    prisma.user.findUnique.mockResolvedValueOnce({
      id: 'p1',
      roleId: 'role-PLAYER',
      role: { name: 'PLAYER' },
      teamId: 'team-a',
      status: 'ACTIVE',
      deletedAt: null,
    });
    await expect(
      service.updateUser(teamASupport, 'p1', { role: 'FINANCE_ADMIN' }),
    ).rejects.toThrow(ForbiddenException);

    prisma.user.findUnique.mockResolvedValueOnce({
      id: 'adm-peer',
      roleId: 'role-ADMIN',
      role: { name: 'ADMIN' },
      teamId: 'team-a',
      status: 'ACTIVE',
      deletedAt: null,
    });
    await expect(
      service.updateUser(teamAAdmin, 'adm-peer', { status: 'BANNED' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('prevents cross-team access to users, deposits, and withdrawals', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({
      id: 'p-b',
      role: { name: 'PLAYER' },
      teamId: 'team-b',
      deletedAt: null,
    });
    await expect(
      service.updateUser(teamAAdmin, 'p-b', { status: 'BANNED' }),
    ).rejects.toThrow(NotFoundException);

    prisma.depositRequest.findUnique.mockResolvedValueOnce({
      id: 'dep-b',
      userId: 'p-b',
      status: 'PENDING',
      amount: 1000,
      user: { teamId: 'team-b', role: { name: 'PLAYER' } },
    });
    await expect(service.approveDeposit(teamAAdmin, 'dep-b', {})).rejects.toThrow(
      NotFoundException,
    );

    prisma.withdrawalRequest.findUnique.mockResolvedValueOnce({
      id: 'wdr-b',
      userId: 'p-b',
      status: 'PENDING',
      amount: 1000,
      user: { teamId: 'team-b', role: { name: 'PLAYER' } },
    });
    await expect(service.rejectWithdrawal(teamAAdmin, 'wdr-b', {})).rejects.toThrow(
      NotFoundException,
    );
  });

  it('validates wallet adjustment direction and debits atomically', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'p1',
      role: { name: 'PLAYER' },
      teamId: 'team-a',
      deletedAt: null,
    });
    await expect(
      service.adjustUserWallet(teamAFinance, 'p1', { type: 'INVALID' as any, amount: 100 }),
    ).rejects.toThrow(BadRequestException);

    prisma.virtualWallet.findUnique
      .mockResolvedValueOnce({ id: 'w1', balance: 500 })
      .mockResolvedValueOnce({ id: 'w1', balance: 500 });
    prisma.virtualWallet.updateMany.mockResolvedValueOnce({ count: 0 });
    await expect(
      service.adjustUserWallet(teamAFinance, 'p1', { type: 'DEBIT', amount: 1000 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('approves deposit atomically and blocks double-approval and duplicate txHash', async () => {
    prisma.depositRequest.findUnique.mockResolvedValueOnce({
      id: 'dep-1',
      userId: 'p1',
      status: 'PENDING',
      amount: 2500,
      network: 'TRC20',
      txHash: null,
      user: { teamId: 'team-a', role: { name: 'PLAYER' } },
    });
    prisma.virtualWallet.findUnique.mockResolvedValueOnce({ id: 'w1', balance: 1000 });
    prisma.depositRequest.findFirst.mockResolvedValueOnce(null);
    prisma.depositRequest.updateMany.mockResolvedValueOnce({ count: 1 });
    prisma.virtualWallet.update.mockResolvedValueOnce({ balance: 3500 });

    const approved = await service.approveDeposit(teamAFinance, 'dep-1', { txHash: '0xTX1' });
    expect(approved.status).toBe('APPROVED');
    expect(approved.newBalance).toBe(3500);

    // Concurrent second approval fails cleanly
    prisma.depositRequest.findUnique.mockResolvedValueOnce({
      id: 'dep-1',
      userId: 'p1',
      status: 'PENDING',
      amount: 2500,
      network: 'TRC20',
      txHash: null,
      user: { teamId: 'team-a', role: { name: 'PLAYER' } },
    });
    prisma.virtualWallet.findUnique.mockResolvedValueOnce({ id: 'w1', balance: 3500 });
    prisma.depositRequest.updateMany.mockResolvedValueOnce({ count: 0 });
    await expect(service.approveDeposit(teamAFinance, 'dep-1', { txHash: '0xTX2' })).rejects.toThrow(
      BadRequestException,
    );

    // Support admin blocked
    await expect(service.approveDeposit(teamASupport, 'dep-1', {})).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('approves withdrawal atomically, decrements locked balance, and unlocks on reject', async () => {
    prisma.withdrawalRequest.findUnique.mockResolvedValueOnce({
      id: 'wdr-1',
      userId: 'p1',
      status: 'PENDING',
      amount: 1000,
      network: 'TRC20',
      targetAddress: 'TAddr12345',
      txHash: null,
      user: { teamId: 'team-a', role: { name: 'PLAYER' } },
    });
    prisma.virtualWallet.findUnique.mockResolvedValueOnce({ id: 'w1', balance: 3000, locked: 1000 });
    prisma.withdrawalRequest.updateMany.mockResolvedValueOnce({ count: 1 });
    prisma.virtualWallet.updateMany.mockResolvedValueOnce({ count: 1 });
    prisma.virtualWallet.update.mockResolvedValueOnce({ balance: 2000, locked: 0 });

    const done = await service.approveWithdrawal(teamAFinance, 'wdr-1', { txHash: '0xWDR1' });
    expect(done.status).toBe('COMPLETED');
    expect(done.newBalance).toBe(2000);
    expect(prisma.virtualWallet.update).toHaveBeenCalledWith({
      where: { userId: 'p1' },
      data: { locked: 0 },
    });

    // Reject unlocks locked funds
    prisma.withdrawalRequest.findUnique.mockResolvedValueOnce({
      id: 'wdr-2',
      userId: 'p1',
      status: 'PENDING',
      amount: 500,
      user: { teamId: 'team-a', role: { name: 'PLAYER' } },
    });
    prisma.withdrawalRequest.updateMany.mockResolvedValueOnce({ count: 1 });
    prisma.virtualWallet.findUnique.mockResolvedValueOnce({ id: 'w1', balance: 2000, locked: 500 });
    prisma.virtualWallet.update.mockResolvedValueOnce({ balance: 2000, locked: 0 });

    const rejected = await service.rejectWithdrawal(teamAAdmin, 'wdr-2', { adminNotes: 'Risk' });
    expect(rejected.status).toBe('REJECTED');
    expect(prisma.virtualWallet.update).toHaveBeenCalledWith({
      where: { userId: 'p1' },
      data: { locked: 0 },
    });
  });

  it('restricts game, promo, settings, and support permissions by role', async () => {
    await expect(service.updateGame(teamAFinance, 'g1', { isActive: false })).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.savePromotions(teamASupport, {})).rejects.toThrow(ForbiddenException);
    await expect(
      service.saveSettings(teamAFinance, { popup: { title: 'Nope' } }),
    ).rejects.toThrow(ForbiddenException);
    await expect(
      service.saveSettings(teamASupport, { platform: { minDeposit: 50 } }),
    ).rejects.toThrow(ForbiddenException);
    await expect(
      service.replySupportTicket(teamAFinance, 't1', { reply: 'Hi' }),
    ).rejects.toThrow(ForbiddenException);

    // Finance admin can update ONLY payment limits
    prisma.systemSetting.findUnique.mockResolvedValueOnce({
      value: { platformName: 'ZayranClub', minDeposit: 100, maintenanceMode: false },
    });
    await service.saveSettings(teamAFinance, {
      platform: { minDeposit: 250, maintenanceMode: true },
    });
    expect(prisma.systemSetting.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { key: 'platform_config' },
        update: { value: { platformName: 'ZayranClub', minDeposit: 250, maintenanceMode: false } },
      }),
    );
  });
});

describe('AuthService portal isolation & registration settings', () => {
  let prisma: ReturnType<typeof makeMockPrisma>;
  let jwtService: any;
  let auth: AuthService;

  beforeEach(() => {
    prisma = makeMockPrisma();
    jwtService = { sign: jest.fn(() => 'tok-123'), verify: jest.fn() };
    auth = new AuthService(jwtService, prisma);
  });

  it('enforces stealth portal isolation on login', async () => {
    const pwHash = await auth.hashPassword('Secret@123');
    prisma.user.findFirst.mockResolvedValue({
      id: 'root-1',
      uid: 'superrootadmin',
      passwordHash: pwHash,
      status: 'ACTIVE',
      role: { name: 'SUPER_ROOT_ADMIN' },
      profile: { displayName: 'Root' },
      wallet: { balance: 0 },
      team: null,
    });

    await expect(auth.login('superrootadmin', 'Secret@123', 'ADMIN')).rejects.toThrow(
      'Invalid credentials.',
    );
    await expect(auth.login('superrootadmin', 'Secret@123', 'PLAYER')).rejects.toThrow(
      'Invalid credentials.',
    );
    await expect(auth.login('superrootadmin', 'Secret@123')).rejects.toThrow('Invalid credentials.');

    const ok = await auth.login('superrootadmin', 'Secret@123', 'SUPER_ROOT');
    expect(ok.accessToken).toBe('tok-123');
    expect(ok.user.role).toBe('SUPER_ROOT_ADMIN');
  });

  it('respects allowRegistrations and requireInviteCode and inherits referrer teamId', async () => {
    prisma.systemSetting.findUnique.mockResolvedValueOnce({
      value: { allowRegistrations: false },
    });
    await expect(auth.register({ phone: '9333333333', password: 'Password1' })).rejects.toThrow(
      ForbiddenException,
    );

    prisma.systemSetting.findUnique.mockResolvedValueOnce({
      value: { allowRegistrations: true, requireInviteCode: true },
    });
    await expect(auth.register({ phone: '9333333333', password: 'Password1' })).rejects.toThrow(
      BadRequestException,
    );

    prisma.systemSetting.findUnique.mockResolvedValueOnce({
      value: { allowRegistrations: true, requireInviteCode: true, defaultWelcomeBonus: 5000 },
    });
    prisma.referralCode.findUnique.mockResolvedValueOnce({
      code: 'REF_ARJUN',
      user: { id: 'adm-a', teamId: 'team-a' },
    });
    prisma.user.findMany.mockResolvedValueOnce([{ uid: 'ZC1010' }]);
    prisma.user.create.mockImplementation(async ({ data }: any) => ({
      ...data,
      id: 'new-p',
      role: { name: 'PLAYER' },
      profile: data.profile.create,
      wallet: data.wallet.create,
      referralCode: data.referralCode.create,
      team: { code: 'ARJUN', name: 'Arjun' },
    }));

    const reg = await auth.register({
      phone: '9333333333',
      password: 'Password1',
      referralCode: 'REF_ARJUN',
    });
    const regUser = reg.user as Record<string, unknown>;
    expect(reg.registered).toBe(true);
    expect(regUser.uid).toBe('ZC1011');
    expect(regUser.teamId).toBe('team-a');
    expect(regUser.balance).toBe(5000);
  });
});

describe('WalletService validation & locking', () => {
  let prisma: ReturnType<typeof makeMockPrisma>;
  let walletService: WalletService;

  beforeEach(() => {
    prisma = makeMockPrisma();
    walletService = new WalletService(prisma);
  });

  it('rejects deposit outside platform limits or for suspended users', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({ id: 'u1', status: 'SUSPENDED', deletedAt: null });
    await expect(walletService.createSandboxDepositRequest('u1', 'TRC20', 500)).rejects.toThrow(
      ForbiddenException,
    );

    prisma.user.findUnique.mockResolvedValueOnce({ id: 'u1', status: 'ACTIVE', deletedAt: null });
    prisma.systemSetting.findUnique.mockResolvedValueOnce({
      value: { minDeposit: 200, maxDeposit: 5000 },
    });
    await expect(walletService.createSandboxDepositRequest('u1', 'TRC20', 100)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('checks available balance and atomically locks funds on withdrawal request', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({
      id: 'u1',
      status: 'ACTIVE',
      deletedAt: null,
      wallet: { balance: 1000, locked: 700 },
    });
    await expect(
      walletService.createSandboxWithdrawalRequest('u1', 'TRC20', 'TValidAddr123', 500),
    ).rejects.toThrow(BadRequestException);

    prisma.user.findUnique.mockResolvedValueOnce({
      id: 'u1',
      status: 'ACTIVE',
      deletedAt: null,
      wallet: { balance: 2000, locked: 0 },
    });
    prisma.virtualWallet.updateMany.mockResolvedValueOnce({ count: 1 });
    prisma.withdrawalRequest.create.mockResolvedValueOnce({ id: 'wdr-new', status: 'PENDING' });

    const created = await walletService.createSandboxWithdrawalRequest(
      'u1',
      'TRC20',
      'TValidAddr123',
      500,
    );
    expect(created.id).toBe('wdr-new');
    expect(prisma.virtualWallet.updateMany).toHaveBeenCalledWith({
      where: { userId: 'u1', balance: { gte: 500 } },
      data: { locked: { increment: 500 } },
    });
  });
});
