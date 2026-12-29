export type UserStatus = "ACTIVE" | "SUSPENDED" | "BANNED";
export type AdminRole =
  | "SUPER_ROOT_ADMIN"
  | "SUPER_ADMIN"
  | "ADMIN"
  | "FINANCE_ADMIN"
  | "SUPPORT_ADMIN";
export type UserRole = "PLAYER" | AdminRole;
export type LoginPortal = "SUPER_ROOT" | "ADMIN" | "PLAYER";

export interface BranchControlConfig {
  depositsEnabled: boolean;
  withdrawalsEnabled: boolean;
}

export interface AdminTeam {
  id: string;
  code: string;
  name: string;
  ownerAdminId?: string | null;
  isActive: boolean;
  depositsEnabled?: boolean;
  withdrawalsEnabled?: boolean;
  createdAt: string;
}
export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED";
export type UsdtNetwork = "TRC20" | "BEP20";
export type GameType =
  | "BIG_SMALL"
  | "CRASH"
  | "AVIATOR"
  | "CHICKEN_ROAD"
  | "LUCKY_JET"
  | "TOWER_RUSH"
  | "ANDAR_BAHAR"
  | "MINES"
  | "RUMMY"
  | "K3_LOTRE"
  | "FIVE_D_LOTRE";

export interface ZayranUser {
  id: string;
  uid: string;
  phone: string | null;
  email: string | null;
  password: string;
  displayName: string;
  role: UserRole;
  teamId?: string | null;
  teamCode?: string | null;
  teamName?: string | null;
  parentAdminId?: string | null;
  vipTier: string;
  country: string;
  status: UserStatus;
  balance: number;
  locked: number;
  referralCode: string;
  twoFactorEnabled: boolean;
  totalWager: number;
  totalDeposits: number;
  totalWithdrawals: number;
  referralsCount: number;
  createdAt: string;
  lastLoginAt: string;
}

export interface DepositRequestItem {
  id: string;
  userId: string;
  uid: string;
  displayName: string;
  phone: string | null;
  vipTier: string;
  network: UsdtNetwork;
  depositAddress: string;
  amount: number;
  txHash?: string;
  status: RequestStatus;
  isSandbox: boolean;
  adminNotes?: string;
  createdAt: string;
}

export interface WithdrawalRequestItem {
  id: string;
  userId: string;
  uid: string;
  displayName: string;
  phone: string | null;
  vipTier: string;
  network: UsdtNetwork;
  targetAddress: string;
  amount: number;
  txHash?: string;
  status: RequestStatus;
  isSandbox: boolean;
  approvedBy?: string;
  adminNotes?: string;
  createdAt: string;
}

export interface ManagedGame {
  id: string;
  slug: string;
  type: GameType;
  name: string;
  category: string;
  description: string;
  isActive: boolean;
  minWager: number;
  maxWager: number;
  rtp: number;
  houseEdge: number;
  roundsPlayed: number;
  totalWagered: number;
  totalPayout: number;
  config: Record<string, unknown>;
}

export interface GameHistoryRecord {
  id: string;
  roundNumber: string;
  gameType: GameType;
  gameName: string;
  uid: string;
  displayName: string;
  wager: number;
  payout: number;
  multiplier: number;
  choice: string;
  isWin: boolean;
  outcomeHash: string;
  createdAt: string;
}

export interface GiftCodeItem {
  code: string;
  amount: number;
  maxUses: number;
  usedCount: number;
  active: boolean;
  expiresAt: string;
}

export interface WheelSegmentItem {
  id: string;
  label: string;
  amount: number;
  weight: number;
  color: string;
}

export interface PromoBannerItem {
  id: string;
  title: string;
  tag: string;
  active: boolean;
  rewardText: string;
}

export interface PromotionsConfig {
  activityAward: {
    enabled: boolean;
    title: string;
    subtitle: string;
    autoClaim: boolean;
    tiers: { id: string; label: string; targetWager: number; reward: number }[];
  };
  invitationBonus: {
    enabled: boolean;
    title: string;
    subtitle: string;
    minQualifiedDeposit: number;
    level1CommissionPct: number;
    level2CommissionPct: number;
    level3CommissionPct: number;
    tiers: { id: string; invitees: number; reward: number }[];
  };
  bettingRebate: {
    enabled: boolean;
    title: string;
    subtitle: string;
    minDailyWager: number;
    maxDailyRebate: number;
    settlementMode: "INSTANT" | "DAILY_MIDNIGHT";
    rates: { category: string; ratePct: number }[];
  };
  superJackpot: {
    enabled: boolean;
    title: string;
    subtitle: string;
    poolDisplayAmount: number;
    minBetAmount: number;
    maxDailyClaims: number;
    tiers: { id: string; minMultiplier: number; reward: number }[];
  };
  inviteWheel: {
    enabled: boolean;
    title: string;
    subtitle: string;
    invitesPerSpin: number;
    dailySpinLimit: number;
    segments: WheelSegmentItem[];
  };
  gifts: {
    enabled: boolean;
    title: string;
    subtitle: string;
    codes: GiftCodeItem[];
  };
  attendanceBonus: {
    enabled: boolean;
    title: string;
    subtitle: string;
    resetOnMiss: boolean;
    minWagerRequired: number;
    days: { day: number; reward: number }[];
  };
  banners: PromoBannerItem[];
}

export interface PlatformConfig {
  platformName: string;
  currencySymbol: string;
  currencyCode: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  enableRealMoneyGaming: boolean;
  enableProductionUsdt: boolean;
  usdtNetworkMode: string;
  allowRegistrations: boolean;
  requireInviteCode: boolean;
  defaultWelcomeBonus: number;
  defaultCountryCode: string;
  minDeposit: number;
  maxDeposit: number;
  dailyDepositLimit: number;
  minWithdrawal: number;
  maxWithdrawal: number;
  dailyWithdrawalCountLimit: number;
  withdrawalFeePercent: number;
  highRiskWithdrawalThreshold: number;
  require2faForAdmin: boolean;
  sessionTimeoutMinutes: number;
  rateLimitPerMinute: number;
  trc20TreasuryAddress: string;
  bep20TreasuryAddress: string;
  marqueeAnnouncement: string;
  supportHandle: string;
}

export interface PopupConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  ctaText: string;
  tiers: { deposit: number; bonus: number }[];
}

export interface AuditLogItem {
  id: string;
  action: string;
  targetId: string;
  adminName: string;
  adminRole: string;
  details: string;
  createdAt: string;
}

export interface SupportTicketItem {
  id: string;
  uid: string;
  displayName: string;
  subject: string;
  message: string;
  status: "OPEN" | "RESOLVED";
  reply?: string;
  createdAt: string;
}

export interface ZayranStoreState {
  teams?: AdminTeam[];
  branchControls?: Record<string, BranchControlConfig>;
  users: ZayranUser[];
  deposits: DepositRequestItem[];
  withdrawals: WithdrawalRequestItem[];
  games: ManagedGame[];
  gameHistory: GameHistoryRecord[];
  promotions: PromotionsConfig;
  platform: PlatformConfig;
  popup: PopupConfig;
  auditLogs: AuditLogItem[];
  tickets: SupportTicketItem[];
}

export const STORE_KEY = "zayran_store_v1";
export const USER_SESSION_KEY = "zayran_user";
export const POPUP_SETTINGS_KEY = "zayran_popup_settings";

export const INITIAL_TEAMS: AdminTeam[] = [
  { id: "team-arjun", code: "ARJUN", name: "Arjun", ownerAdminId: "adm-arjun-01", isActive: true, createdAt: "2026-11-01T08:00:00Z" },
  { id: "team-nilu", code: "NILU", name: "Nilu", ownerAdminId: "adm-nilu-01", isActive: true, createdAt: "2026-11-02T08:00:00Z" },
  { id: "team-akash", code: "AKASH", name: "Akash", ownerAdminId: "adm-akash-01", isActive: true, createdAt: "2026-11-03T08:00:00Z" },
];

export const SUPER_ROOT_ACCOUNT: ZayranUser = {
  id: "adm-root-00",
  uid: "superrootadmin",
  phone: "9999990000",
  email: "superrootadmin@zayran.internal",
  password: "SuperRoot@2026",
  displayName: "Super Root Admin",
  role: "SUPER_ROOT_ADMIN",
  teamId: null,
  teamCode: null,
  teamName: null,
  parentAdminId: null,
  vipTier: "VIP5",
  country: "AE",
  status: "ACTIVE",
  balance: 0,
  locked: 0,
  referralCode: "ROOT_INTERNAL",
  twoFactorEnabled: true,
  totalWager: 0,
  totalDeposits: 0,
  totalWithdrawals: 0,
  referralsCount: 0,
  createdAt: "2026-11-01T00:00:00Z",
  lastLoginAt: "2026-12-16T14:50:00Z",
};

export const ADMIN_CREDENTIALS: ZayranUser[] = [
  // Primary Admin alias (Arjun team)
  {
    id: "adm-primary-01",
    uid: "admin",
    phone: "9999990001",
    email: "admin@zayran.club",
    password: "Zayran@2026",
    displayName: "Zayran Admin",
    role: "ADMIN",
    teamId: "team-arjun",
    teamCode: "ARJUN",
    teamName: "Arjun",
    vipTier: "VIP5",
    country: "AE",
    status: "ACTIVE",
    balance: 100000,
    locked: 0,
    referralCode: "REF_ADMIN",
    twoFactorEnabled: true,
    totalWager: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-11-01T08:00:00Z",
    lastLoginAt: "2026-12-16T14:50:00Z",
  },
  // Arjun
  {
    id: "adm-arjun-01",
    uid: "arjun",
    phone: "9999990011",
    email: "arjunadmin@zayran.club",
    password: "arjunadmin@123",
    displayName: "Arjun Admin",
    role: "ADMIN",
    teamId: "team-arjun",
    teamCode: "ARJUN",
    teamName: "Arjun",
    vipTier: "VIP5",
    country: "AE",
    status: "ACTIVE",
    balance: 100000,
    locked: 0,
    referralCode: "REF_ARJUN",
    twoFactorEnabled: true,
    totalWager: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-11-01T08:00:00Z",
    lastLoginAt: "2026-12-16T14:50:00Z",
  },
  {
    id: "adm-arjun-fin",
    uid: "arjunfinance",
    phone: "9999990012",
    email: "arjunfinance@zayran.club",
    password: "arjunfinance@123",
    displayName: "Arjun Finance Controller",
    role: "FINANCE_ADMIN",
    teamId: "team-arjun",
    teamCode: "ARJUN",
    teamName: "Arjun",
    parentAdminId: "adm-arjun-01",
    vipTier: "VIP4",
    country: "AE",
    status: "ACTIVE",
    balance: 25000,
    locked: 0,
    referralCode: "REF_ARJUN_FIN",
    twoFactorEnabled: true,
    totalWager: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-11-02T09:00:00Z",
    lastLoginAt: "2026-12-16T13:10:00Z",
  },
  {
    id: "adm-arjun-sup",
    uid: "arjunsupport",
    phone: "9999990013",
    email: "arjunsupport@zayran.club",
    password: "arjunsupport@123",
    displayName: "Arjun Support Lead",
    role: "SUPPORT_ADMIN",
    teamId: "team-arjun",
    teamCode: "ARJUN",
    teamName: "Arjun",
    parentAdminId: "adm-arjun-01",
    vipTier: "VIP3",
    country: "AE",
    status: "ACTIVE",
    balance: 10000,
    locked: 0,
    referralCode: "REF_ARJUN_SUP",
    twoFactorEnabled: true,
    totalWager: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-11-03T10:00:00Z",
    lastLoginAt: "2026-12-16T11:40:00Z",
  },
  // Nilu
  {
    id: "adm-nilu-01",
    uid: "nilu",
    phone: "9999990021",
    email: "niluadmin@zayran.club",
    password: "niluadmin@123",
    displayName: "Nilu Admin",
    role: "ADMIN",
    teamId: "team-nilu",
    teamCode: "NILU",
    teamName: "Nilu",
    vipTier: "VIP5",
    country: "AE",
    status: "ACTIVE",
    balance: 100000,
    locked: 0,
    referralCode: "REF_NILU",
    twoFactorEnabled: true,
    totalWager: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-11-02T08:00:00Z",
    lastLoginAt: "2026-12-16T14:50:00Z",
  },
  {
    id: "adm-nilu-fin",
    uid: "nilufinance",
    phone: "9999990022",
    email: "nilufinance@zayran.club",
    password: "nilufinance@123",
    displayName: "Nilu Finance Controller",
    role: "FINANCE_ADMIN",
    teamId: "team-nilu",
    teamCode: "NILU",
    teamName: "Nilu",
    parentAdminId: "adm-nilu-01",
    vipTier: "VIP4",
    country: "AE",
    status: "ACTIVE",
    balance: 25000,
    locked: 0,
    referralCode: "REF_NILU_FIN",
    twoFactorEnabled: true,
    totalWager: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-11-02T09:00:00Z",
    lastLoginAt: "2026-12-16T13:10:00Z",
  },
  {
    id: "adm-nilu-sup",
    uid: "nilusupport",
    phone: "9999990023",
    email: "nilusupport@zayran.club",
    password: "nilusupport@123",
    displayName: "Nilu Support Lead",
    role: "SUPPORT_ADMIN",
    teamId: "team-nilu",
    teamCode: "NILU",
    teamName: "Nilu",
    parentAdminId: "adm-nilu-01",
    vipTier: "VIP3",
    country: "AE",
    status: "ACTIVE",
    balance: 10000,
    locked: 0,
    referralCode: "REF_NILU_SUP",
    twoFactorEnabled: true,
    totalWager: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-11-03T10:00:00Z",
    lastLoginAt: "2026-12-16T11:40:00Z",
  },
  // Akash
  {
    id: "adm-akash-01",
    uid: "akash",
    phone: "9999990031",
    email: "akashadmin@zayran.club",
    password: "akashadmin@123",
    displayName: "Akash Admin",
    role: "ADMIN",
    teamId: "team-akash",
    teamCode: "AKASH",
    teamName: "Akash",
    vipTier: "VIP5",
    country: "AE",
    status: "ACTIVE",
    balance: 100000,
    locked: 0,
    referralCode: "REF_AKASH",
    twoFactorEnabled: true,
    totalWager: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-11-03T08:00:00Z",
    lastLoginAt: "2026-12-16T14:50:00Z",
  },
  {
    id: "adm-akash-fin",
    uid: "akashfinance",
    phone: "9999990032",
    email: "akashfinance@zayran.club",
    password: "akashfinance@123",
    displayName: "Akash Finance Controller",
    role: "FINANCE_ADMIN",
    teamId: "team-akash",
    teamCode: "AKASH",
    teamName: "Akash",
    parentAdminId: "adm-akash-01",
    vipTier: "VIP4",
    country: "AE",
    status: "ACTIVE",
    balance: 25000,
    locked: 0,
    referralCode: "REF_AKASH_FIN",
    twoFactorEnabled: true,
    totalWager: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-11-03T09:00:00Z",
    lastLoginAt: "2026-12-16T13:10:00Z",
  },
  {
    id: "adm-akash-sup",
    uid: "akashsupport",
    phone: "9999990033",
    email: "akashsupport@zayran.club",
    password: "akashsupport@123",
    displayName: "Akash Support Lead",
    role: "SUPPORT_ADMIN",
    teamId: "team-akash",
    teamCode: "AKASH",
    teamName: "Akash",
    parentAdminId: "adm-akash-01",
    vipTier: "VIP3",
    country: "AE",
    status: "ACTIVE",
    balance: 10000,
    locked: 0,
    referralCode: "REF_AKASH_SUP",
    twoFactorEnabled: true,
    totalWager: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-11-03T10:00:00Z",
    lastLoginAt: "2026-12-16T11:40:00Z",
  },
];

export const DUMMY_USERS: ZayranUser[] = [
  {
    id: "usr-dummy-01",
    uid: "ZC1001",
    phone: "9000000001",
    email: "user1@zayran.demo",
    password: "Zayran@101",
    displayName: "Aarav Sharma",
    role: "PLAYER",
    teamId: "team-arjun",
    teamCode: "ARJUN",
    teamName: "Arjun",
    parentAdminId: "adm-arjun-01",
    vipTier: "VIP3",
    country: "IN",
    status: "ACTIVE",
    balance: 25400,
    locked: 0,
    referralCode: "ZAY1001001",
    twoFactorEnabled: false,
    totalWager: 64200,
    totalDeposits: 18000,
    totalWithdrawals: 1500,
    referralsCount: 5,
    createdAt: "2026-11-10T10:15:00Z",
    lastLoginAt: "2026-12-16T14:20:00Z",
  },
  {
    id: "usr-dummy-02",
    uid: "ZC1002",
    phone: "9000000002",
    email: "user2@zayran.demo",
    password: "Zayran@102",
    displayName: "Zoya Khan",
    role: "PLAYER",
    teamId: "team-arjun",
    teamCode: "ARJUN",
    teamName: "Arjun",
    parentAdminId: "adm-arjun-01",
    vipTier: "VIP4",
    country: "AE",
    status: "ACTIVE",
    balance: 48950,
    locked: 4500,
    referralCode: "ZAY1002002",
    twoFactorEnabled: true,
    totalWager: 142500,
    totalDeposits: 42000,
    totalWithdrawals: 12000,
    referralsCount: 11,
    createdAt: "2026-11-11T12:00:00Z",
    lastLoginAt: "2026-12-16T14:55:00Z",
  },
  {
    id: "usr-dummy-03",
    uid: "ZC1003",
    phone: "9000000003",
    email: "user3@zayran.demo",
    password: "Zayran@103",
    displayName: "Rohan Verma",
    role: "PLAYER",
    teamId: "team-arjun",
    teamCode: "ARJUN",
    teamName: "Arjun",
    parentAdminId: "adm-arjun-01",
    vipTier: "VIP1",
    country: "IN",
    status: "ACTIVE",
    balance: 8250,
    locked: 0,
    referralCode: "ZAY1003003",
    twoFactorEnabled: false,
    totalWager: 19400,
    totalDeposits: 5000,
    totalWithdrawals: 0,
    referralsCount: 2,
    createdAt: "2026-11-14T09:30:00Z",
    lastLoginAt: "2026-12-15T21:10:00Z",
  },
  {
    id: "usr-dummy-04",
    uid: "ZC1004",
    phone: "9000000004",
    email: "user4@zayran.demo",
    password: "Zayran@104",
    displayName: "Meera Nair",
    role: "PLAYER",
    teamId: "team-arjun",
    teamCode: "ARJUN",
    teamName: "Arjun",
    parentAdminId: "adm-arjun-01",
    vipTier: "VIP2",
    country: "IN",
    status: "ACTIVE",
    balance: 15750,
    locked: 0,
    referralCode: "ZAY1004004",
    twoFactorEnabled: false,
    totalWager: 41800,
    totalDeposits: 12500,
    totalWithdrawals: 2000,
    referralsCount: 4,
    createdAt: "2026-11-16T16:45:00Z",
    lastLoginAt: "2026-12-16T10:05:00Z",
  },
  {
    id: "usr-dummy-05",
    uid: "ZC1005",
    phone: "9000000005",
    email: "user5@zayran.demo",
    password: "Zayran@105",
    displayName: "Kabir Patel",
    role: "PLAYER",
    teamId: "team-nilu",
    teamCode: "NILU",
    teamName: "Nilu",
    parentAdminId: "adm-nilu-01",
    vipTier: "VIP5",
    country: "AE",
    status: "ACTIVE",
    balance: 84200,
    locked: 28000,
    referralCode: "ZAY1005005",
    twoFactorEnabled: true,
    totalWager: 385000,
    totalDeposits: 95000,
    totalWithdrawals: 34000,
    referralsCount: 26,
    createdAt: "2026-11-18T11:20:00Z",
    lastLoginAt: "2026-12-16T14:42:00Z",
  },
  {
    id: "usr-dummy-06",
    uid: "ZC1006",
    phone: "9000000006",
    email: "user6@zayran.demo",
    password: "Zayran@106",
    displayName: "Ananya Roy",
    role: "PLAYER",
    teamId: "team-nilu",
    teamCode: "NILU",
    teamName: "Nilu",
    parentAdminId: "adm-nilu-01",
    vipTier: "VIP2",
    country: "IN",
    status: "ACTIVE",
    balance: 12300,
    locked: 0,
    referralCode: "ZAY1006006",
    twoFactorEnabled: false,
    totalWager: 28900,
    totalDeposits: 8000,
    totalWithdrawals: 1000,
    referralsCount: 3,
    createdAt: "2026-11-20T14:10:00Z",
    lastLoginAt: "2026-12-16T08:15:00Z",
  },
  {
    id: "usr-dummy-07",
    uid: "ZC1007",
    phone: "9000000007",
    email: "user7@zayran.demo",
    password: "Zayran@107",
    displayName: "Vikram Singh",
    role: "PLAYER",
    teamId: "team-nilu",
    teamCode: "NILU",
    teamName: "Nilu",
    parentAdminId: "adm-nilu-01",
    vipTier: "VIP1",
    country: "IN",
    status: "SUSPENDED",
    balance: 4600,
    locked: 0,
    referralCode: "ZAY1007007",
    twoFactorEnabled: false,
    totalWager: 11200,
    totalDeposits: 3000,
    totalWithdrawals: 0,
    referralsCount: 1,
    createdAt: "2026-11-22T07:50:00Z",
    lastLoginAt: "2026-12-12T18:30:00Z",
  },
  {
    id: "usr-dummy-08",
    uid: "ZC1008",
    phone: "9000000008",
    email: "user8@zayran.demo",
    password: "Zayran@108",
    displayName: "Fatima Al-Mansoor",
    role: "PLAYER",
    teamId: "team-akash",
    teamCode: "AKASH",
    teamName: "Akash",
    parentAdminId: "adm-akash-01",
    vipTier: "VIP4",
    country: "AE",
    status: "ACTIVE",
    balance: 62100,
    locked: 0,
    referralCode: "ZAY1008008",
    twoFactorEnabled: true,
    totalWager: 210400,
    totalDeposits: 55000,
    totalWithdrawals: 14500,
    referralsCount: 14,
    createdAt: "2026-11-25T13:00:00Z",
    lastLoginAt: "2026-12-16T13:55:00Z",
  },
  {
    id: "usr-dummy-09",
    uid: "ZC1009",
    phone: "9000000009",
    email: "user9@zayran.demo",
    password: "Zayran@109",
    displayName: "Dev Malhotra",
    role: "PLAYER",
    teamId: "team-akash",
    teamCode: "AKASH",
    teamName: "Akash",
    parentAdminId: "adm-akash-01",
    vipTier: "VIP0",
    country: "IN",
    status: "ACTIVE",
    balance: 1950,
    locked: 0,
    referralCode: "ZAY1009009",
    twoFactorEnabled: false,
    totalWager: 3400,
    totalDeposits: 500,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-12-01T15:25:00Z",
    lastLoginAt: "2026-12-16T09:12:00Z",
  },
  {
    id: "usr-dummy-10",
    uid: "ZC1010",
    phone: "9000000010",
    email: "user10@zayran.demo",
    password: "Zayran@110",
    displayName: "Sana Sheikh",
    role: "PLAYER",
    teamId: "team-akash",
    teamCode: "AKASH",
    teamName: "Akash",
    parentAdminId: "adm-akash-01",
    vipTier: "VIP1",
    country: "IN",
    status: "BANNED",
    balance: 320,
    locked: 0,
    referralCode: "ZAY1010010",
    twoFactorEnabled: false,
    totalWager: 7800,
    totalDeposits: 1200,
    totalWithdrawals: 0,
    referralsCount: 0,
    createdAt: "2026-12-03T18:05:00Z",
    lastLoginAt: "2026-12-10T22:14:00Z",
  },
];

export const LEGACY_PRIMARY_USER: ZayranUser = {
  id: "cmx8yvvip0002m2qi4539buwq",
  uid: "ZC1000",
  phone: "9399154277",
  email: "member9399@zayran.demo",
  password: "lundpudi5400",
  displayName: "MEMBER939915",
  role: "PLAYER",
  teamId: "team-arjun",
  teamCode: "ARJUN",
  teamName: "Arjun",
  parentAdminId: "adm-arjun-01",
  vipTier: "VIP2",
  country: "IN",
  status: "ACTIVE",
  balance: 10000,
  locked: 0,
  referralCode: "4412719247623",
  twoFactorEnabled: false,
  totalWager: 24500,
  totalDeposits: 10000,
  totalWithdrawals: 0,
  referralsCount: 3,
  createdAt: "2026-11-01T00:00:00Z",
  lastLoginAt: "2026-12-16T12:00:00Z",
};

export const INITIAL_GAMES: ManagedGame[] = [
  {
    id: "game-big-small",
    slug: "big-small",
    type: "BIG_SMALL",
    name: "Royal Big Small (Win Go)",
    category: "Lottery",
    description: "30sec / 1Min / 3Min / 5Min Win Go color & number prediction",
    isActive: true,
    minWager: 10,
    maxWager: 25000,
    rtp: 97.6,
    houseEdge: 2.4,
    roundsPlayed: 18420,
    totalWagered: 2840500,
    totalPayout: 2772328,
    config: {
      bigSmallMultiplier: 1.96,
      numberMultiplier: 9.0,
      violetMultiplier: 4.5,
      intervals: ["30sec", "1Min", "3Min", "5Min"],
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
  {
    id: "game-aviator",
    slug: "aviator",
    type: "AVIATOR",
    name: "Aviator Flight",
    category: "Crash",
    description: "Dual-bet propeller crash arena with auto-cashout & live multiplier curve",
    isActive: true,
    minWager: 10,
    maxWager: 25000,
    rtp: 97.0,
    houseEdge: 3.0,
    roundsPlayed: 14890,
    totalWagered: 3420500,
    totalPayout: 3317885,
    config: {
      maxMultiplierCap: 500,
      instantCrashPct: 3.0,
      countdownSec: 5,
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
  {
    id: "game-chicken-road",
    slug: "chicken-road",
    type: "CHICKEN_ROAD",
    name: "Chicken Road",
    category: "Arcade",
    description: "Cross risky lanes step-by-step across 4 difficulty modes for rising multipliers",
    isActive: true,
    minWager: 10,
    maxWager: 15000,
    rtp: 97.0,
    houseEdge: 3.0,
    roundsPlayed: 9640,
    totalWagered: 1645000,
    totalPayout: 1595650,
    config: {
      difficulties: ["EASY", "MEDIUM", "HARD", "DAREDEVIL"],
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
  {
    id: "game-lucky-jet",
    slug: "lucky-jet",
    type: "LUCKY_JET",
    name: "Lucky Jet",
    category: "Crash",
    description: "Neon jetpack ascent crash game with dual slots & auto-bet controls",
    isActive: true,
    minWager: 10,
    maxWager: 25000,
    rtp: 97.0,
    houseEdge: 3.0,
    roundsPlayed: 10320,
    totalWagered: 2198000,
    totalPayout: 2132060,
    config: {
      maxMultiplierCap: 500,
      instantCrashPct: 3.0,
      countdownSec: 5,
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
  {
    id: "game-tower-rush",
    slug: "tower-rush",
    type: "TOWER_RUSH",
    name: "Tower Rush",
    category: "Arcade",
    description: "Drop swinging floors to stack a skyline tower and cash out before it tumbles",
    isActive: true,
    minWager: 10,
    maxWager: 15000,
    rtp: 97.0,
    houseEdge: 3.0,
    roundsPlayed: 7420,
    totalWagered: 1284000,
    totalPayout: 1245480,
    config: {
      maxFloors: 25,
      bonusFloorChancePct: 18,
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
  {
    id: "game-crash",
    slug: "crash",
    type: "CRASH",
    name: "Royal Ascent Crash",
    category: "Original",
    description: "Real-time multiplier ascent up to 1000x with auto-cashout",
    isActive: true,
    minWager: 10,
    maxWager: 20000,
    rtp: 97.0,
    houseEdge: 3.0,
    roundsPlayed: 11230,
    totalWagered: 1920400,
    totalPayout: 1862788,
    config: {
      maxMultiplierCap: 1000,
      instantCrashPct: 3.0,
      tickSpeedMs: 80,
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
  {
    id: "game-andar-bahar",
    slug: "andar-bahar",
    type: "ANDAR_BAHAR",
    name: "Dubai Andar Bahar",
    category: "Casino",
    description: "52-card CSPRNG Fisher-Yates shuffle joker matching table",
    isActive: true,
    minWager: 10,
    maxWager: 50000,
    rtp: 96.5,
    houseEdge: 3.5,
    roundsPlayed: 6410,
    totalWagered: 1385000,
    totalPayout: 1336525,
    config: {
      andarMultiplier: 1.9,
      baharMultiplier: 2.0,
      sideBetsEnabled: true,
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
  {
    id: "game-mines",
    slug: "mines",
    type: "MINES",
    name: "Vault Mines",
    category: "Mines",
    description: "5x5 progressive diamond vault grid with 1–24 mines",
    isActive: true,
    minWager: 10,
    maxWager: 15000,
    rtp: 97.0,
    houseEdge: 3.0,
    roundsPlayed: 8910,
    totalWagered: 1140200,
    totalPayout: 1105994,
    config: {
      minMines: 1,
      maxMines: 24,
      gridSize: 25,
      maxWinCap: 250000,
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
  {
    id: "game-rummy",
    slug: "rummy",
    type: "RUMMY",
    name: "Royal Rummy",
    category: "Rummy",
    description: "13-card Points, Pool 101 & Deals Rummy tables",
    isActive: true,
    minWager: 20,
    maxWager: 25000,
    rtp: 96.0,
    houseEdge: 4.0,
    roundsPlayed: 3180,
    totalWagered: 890000,
    totalPayout: 854400,
    config: {
      rakePercent: 4.0,
      turnTimerSec: 30,
      modes: ["POINTS", "POOL", "DEALS"],
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
  {
    id: "game-k3",
    slug: "big-small",
    type: "K3_LOTRE",
    name: "K3 Lotre",
    category: "Lottery",
    description: "3-dice sum, triple, and odd/even fast lottery rounds",
    isActive: true,
    minWager: 10,
    maxWager: 10000,
    rtp: 97.2,
    houseEdge: 2.8,
    roundsPlayed: 2940,
    totalWagered: 512000,
    totalPayout: 497664,
    config: {
      intervals: ["1Min", "3Min", "5Min"],
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
  {
    id: "game-5d",
    slug: "big-small",
    type: "FIVE_D_LOTRE",
    name: "5D Lotre",
    category: "Lottery",
    description: "5-digit positional lottery draw game",
    isActive: true,
    minWager: 10,
    maxWager: 10000,
    rtp: 97.1,
    houseEdge: 2.9,
    roundsPlayed: 2110,
    totalWagered: 418000,
    totalPayout: 405878,
    config: {
      intervals: ["1Min", "3Min", "5Min"],
      provablyFairMode: "CSPRNG_AUTO",
    },
  },
];

export const INITIAL_DEPOSITS: DepositRequestItem[] = [
  {
    id: "dep-1001",
    userId: "usr-dummy-01",
    uid: "ZC1001",
    displayName: "Aarav Sharma",
    phone: "9000000001",
    vipTier: "VIP3",
    network: "TRC20",
    depositAddress: "T_SANDBOX_9A82F1B0C4E122",
    amount: 5000,
    status: "PENDING",
    isSandbox: true,
    adminNotes: "Awaiting testnet confirmation",
    createdAt: "2026-12-16T14:32:00Z",
  },
  {
    id: "dep-1002",
    userId: "usr-dummy-02",
    uid: "ZC1002",
    displayName: "Zoya Khan",
    phone: "9000000002",
    vipTier: "VIP4",
    network: "BEP20",
    depositAddress: "0xSANDBOX_441FA9C2801B99",
    amount: 12000,
    status: "PENDING",
    isSandbox: true,
    createdAt: "2026-12-16T14:48:00Z",
  },
  {
    id: "dep-1003",
    userId: "usr-dummy-08",
    uid: "ZC1008",
    displayName: "Fatima Al-Mansoor",
    phone: "9000000008",
    vipTier: "VIP4",
    network: "TRC20",
    depositAddress: "T_SANDBOX_61AB9033F982C1",
    amount: 8500,
    status: "PENDING",
    isSandbox: true,
    createdAt: "2026-12-16T14:55:00Z",
  },
  {
    id: "dep-1004",
    userId: "usr-dummy-04",
    uid: "ZC1004",
    displayName: "Meera Nair",
    phone: "9000000004",
    vipTier: "VIP2",
    network: "TRC20",
    depositAddress: "T_SANDBOX_71C043E2991A02",
    amount: 2500,
    txHash: "0xSANDBOX_DEP_9012ABCD",
    status: "APPROVED",
    isSandbox: true,
    adminNotes: "Verified and credited",
    createdAt: "2026-12-16T11:20:00Z",
  },
  {
    id: "dep-1005",
    userId: "usr-dummy-05",
    uid: "ZC1005",
    displayName: "Kabir Patel",
    phone: "9000000005",
    vipTier: "VIP5",
    network: "BEP20",
    depositAddress: "0xSANDBOX_18BB72C9403F11",
    amount: 25000,
    txHash: "0xSANDBOX_DEP_7781EFGH",
    status: "COMPLETED",
    isSandbox: true,
    adminNotes: "VIP5 instant credit",
    createdAt: "2026-12-15T19:40:00Z",
  },
  {
    id: "dep-1006",
    userId: "usr-dummy-07",
    uid: "ZC1007",
    displayName: "Vikram Singh",
    phone: "9000000007",
    vipTier: "VIP1",
    network: "TRC20",
    depositAddress: "T_SANDBOX_55DE881A200C34",
    amount: 800,
    status: "REJECTED",
    isSandbox: true,
    adminNotes: "Duplicate sandbox request",
    createdAt: "2026-12-15T14:12:00Z",
  },
];

export const INITIAL_WITHDRAWALS: WithdrawalRequestItem[] = [
  {
    id: "wdr-2001",
    userId: "usr-dummy-02",
    uid: "ZC1002",
    displayName: "Zoya Khan",
    phone: "9000000002",
    vipTier: "VIP4",
    network: "TRC20",
    targetAddress: "TUserTestnet99402ABC123",
    amount: 4500,
    status: "PENDING",
    isSandbox: true,
    createdAt: "2026-12-16T14:15:00Z",
  },
  {
    id: "wdr-2002",
    userId: "usr-dummy-05",
    uid: "ZC1005",
    displayName: "Kabir Patel",
    phone: "9000000005",
    vipTier: "VIP5",
    network: "BEP20",
    targetAddress: "0x9921FABC884012DE5501",
    amount: 28000,
    status: "PENDING",
    isSandbox: true,
    adminNotes: "High-value review (>25k threshold)",
    createdAt: "2026-12-16T14:40:00Z",
  },
  {
    id: "wdr-2003",
    userId: "usr-dummy-01",
    uid: "ZC1001",
    displayName: "Aarav Sharma",
    phone: "9000000001",
    vipTier: "VIP3",
    network: "TRC20",
    targetAddress: "TUserTestnet55190XYZ884",
    amount: 1500,
    txHash: "0xSANDBOX_WDR_4421ZXCV",
    status: "COMPLETED",
    isSandbox: true,
    approvedBy: "ADMIN01",
    adminNotes: "Settled on testnet",
    createdAt: "2026-12-15T16:10:00Z",
  },
  {
    id: "wdr-2004",
    userId: "usr-dummy-10",
    uid: "ZC1010",
    displayName: "Sana Sheikh",
    phone: "9000000010",
    vipTier: "VIP1",
    network: "BEP20",
    targetAddress: "0x0012BannedTestAddress",
    amount: 300,
    status: "REJECTED",
    isSandbox: true,
    approvedBy: "ADMIN01",
    adminNotes: "Account banned due to multi-account abuse flag",
    createdAt: "2026-12-14T20:00:00Z",
  },
];

export const INITIAL_GAME_HISTORY: GameHistoryRecord[] = [
  {
    id: "gh-1",
    roundNumber: "2026121610051",
    gameType: "BIG_SMALL",
    gameName: "Royal Big Small (Win Go)",
    uid: "ZC1001",
    displayName: "Aarav Sharma",
    wager: 500,
    payout: 980,
    multiplier: 1.96,
    choice: "BIG / Green",
    isWin: true,
    outcomeHash: "8f3c91a2e40b7d12f1a8c39b",
    createdAt: "2026-12-16T14:52:00Z",
  },
  {
    id: "gh-2",
    roundNumber: "2026121610052",
    gameType: "CRASH",
    gameName: "Royal Ascent Crash",
    uid: "ZC1002",
    displayName: "Zoya Khan",
    wager: 1000,
    payout: 2450,
    multiplier: 2.45,
    choice: "Cashout @ 2.45x",
    isWin: true,
    outcomeHash: "4e12bc77d90a81c4b211a90e",
    createdAt: "2026-12-16T14:49:00Z",
  },
  {
    id: "gh-3",
    roundNumber: "2026121610053",
    gameType: "ANDAR_BAHAR",
    gameName: "Dubai Andar Bahar",
    uid: "ZC1003",
    displayName: "Rohan Verma",
    wager: 250,
    payout: 475,
    multiplier: 1.9,
    choice: "ANDAR",
    isWin: true,
    outcomeHash: "91ac0382e5f14b88d3209f11",
    createdAt: "2026-12-16T14:41:00Z",
  },
  {
    id: "gh-4",
    roundNumber: "2026121610054",
    gameType: "MINES",
    gameName: "Vault Mines",
    uid: "ZC1004",
    displayName: "Meera Nair",
    wager: 400,
    payout: 0,
    multiplier: 0,
    choice: "5 Mines (Hit tile #14)",
    isWin: false,
    outcomeHash: "7c302f99a11e6b40d508cc71",
    createdAt: "2026-12-16T14:35:00Z",
  },
  {
    id: "gh-5",
    roundNumber: "2026121610055",
    gameType: "RUMMY",
    gameName: "Royal Rummy",
    uid: "ZC1005",
    displayName: "Kabir Patel",
    wager: 1500,
    payout: 2925,
    multiplier: 1.95,
    choice: "Points Table (12 pts)",
    isWin: true,
    outcomeHash: "6b92ea1104c7f8e239aa014c",
    createdAt: "2026-12-16T14:28:00Z",
  },
];

export const INITIAL_PROMOTIONS: PromotionsConfig = {
  activityAward: {
    enabled: true,
    title: "Activity Award",
    subtitle: "Complete daily betting & mission milestones to earn bonus credits",
    autoClaim: false,
    tiers: [
      { id: "act-1", label: "Daily Wager ₹500", targetWager: 500, reward: 18 },
      { id: "act-2", label: "Daily Wager ₹2,000", targetWager: 2000, reward: 68 },
      { id: "act-3", label: "Daily Wager ₹10,000", targetWager: 10000, reward: 288 },
      { id: "act-4", label: "Daily Wager ₹50,000", targetWager: 50000, reward: 1288 },
    ],
  },
  invitationBonus: {
    enabled: true,
    title: "Invitation bonus",
    subtitle: "Invite friends and earn tiered referral milestone rewards",
    minQualifiedDeposit: 200,
    level1CommissionPct: 0.6,
    level2CommissionPct: 0.25,
    level3CommissionPct: 0.1,
    tiers: [
      { id: "inv-1", invitees: 1, reward: 55 },
      { id: "inv-2", invitees: 3, reward: 155 },
      { id: "inv-3", invitees: 10, reward: 555 },
      { id: "inv-4", invitees: 50, reward: 2999 },
    ],
  },
  bettingRebate: {
    enabled: true,
    title: "Betting rebate",
    subtitle: "Automatic daily cashback based on valid game wager volume",
    minDailyWager: 100,
    maxDailyRebate: 5000,
    settlementMode: "INSTANT",
    rates: [
      { category: "Lottery / Big Small", ratePct: 0.5 },
      { category: "Royal Ascent Crash", ratePct: 0.4 },
      { category: "Dubai Andar Bahar", ratePct: 0.45 },
      { category: "Vault Mines", ratePct: 0.4 },
      { category: "Royal Rummy", ratePct: 0.6 },
    ],
  },
  superJackpot: {
    enabled: true,
    title: "Super Jackpot",
    subtitle: "Hit high multipliers in qualifying games to unlock Super Jackpot prizes",
    poolDisplayAmount: 250000,
    minBetAmount: 20,
    maxDailyClaims: 3,
    tiers: [
      { id: "jp-1", minMultiplier: 10, reward: 100 },
      { id: "jp-2", minMultiplier: 25, reward: 350 },
      { id: "jp-3", minMultiplier: 50, reward: 1200 },
      { id: "jp-4", minMultiplier: 100, reward: 5000 },
    ],
  },
  inviteWheel: {
    enabled: true,
    title: "Invite Wheel",
    subtitle: "Spin the wheel for instant ZC rewards with every qualified invite",
    invitesPerSpin: 1,
    dailySpinLimit: 5,
    segments: [
      { id: "w-1", label: "₹10 ZC", amount: 10, weight: 30, color: "#f95959" },
      { id: "w-2", label: "₹25 ZC", amount: 25, weight: 24, color: "#ffa82e" },
      { id: "w-3", label: "₹50 ZC", amount: 50, weight: 18, color: "#18b660" },
      { id: "w-4", label: "₹100 ZC", amount: 100, weight: 12, color: "#6da7f4" },
      { id: "w-5", label: "₹250 ZC", amount: 250, weight: 8, color: "#c86eff" },
      { id: "w-6", label: "₹500 ZC", amount: 500, weight: 4, color: "#f95959" },
      { id: "w-7", label: "₹1,000 ZC", amount: 1000, weight: 2, color: "#fb5b5b" },
      { id: "w-8", label: "₹15 Bonus", amount: 15, weight: 2, color: "#14b8a6" },
    ],
  },
  gifts: {
    enabled: true,
    title: "Gifts",
    subtitle: "Create & manage gift redemption codes for players",
    codes: [
      { code: "ZAYRAN500", amount: 500, maxUses: 500, usedCount: 42, active: true, expiresAt: "2026-12-31" },
      { code: "ROYAL100", amount: 100, maxUses: 1000, usedCount: 184, active: true, expiresAt: "2026-12-31" },
      { code: "DUBAI2026", amount: 250, maxUses: 300, usedCount: 19, active: true, expiresAt: "2026-12-31" },
      { code: "VIPBONUS", amount: 1000, maxUses: 50, usedCount: 7, active: true, expiresAt: "2026-12-31" },
    ],
  },
  attendanceBonus: {
    enabled: true,
    title: "Attendance bonus",
    subtitle: "7-day consecutive daily check-in reward schedule",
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
    { id: "b-1", title: "ZayranClub Official Creator Program", tag: "CREATOR", active: true, rewardText: "Earn up to ₹5,000/wk" },
    { id: "b-2", title: "10-Day Top-Up Demo Bonus", tag: "DEPOSIT", active: true, rewardText: "Up to 10% Extra ZC" },
    { id: "b-3", title: "Win Go Win Streak Bonus", tag: "LOTTERY", active: true, rewardText: "8x Streak = ₹888 ZC" },
    { id: "b-4", title: "Royal Ascent High Multiplier Bonus", tag: "CRASH", active: true, rewardText: "Hit 20x+ for Jackpot" },
    { id: "b-5", title: "Weekly Mystery Demo Bonus", tag: "VIP", active: true, rewardText: "Every Monday 12:00" },
  ],
};

export const INITIAL_PLATFORM_CONFIG: PlatformConfig = {
  platformName: "ZayranClub",
  currencySymbol: "₹",
  currencyCode: "ZC",
  maintenanceMode: false,
  maintenanceMessage: "Platform is undergoing scheduled maintenance. Please check back shortly.",
  enableRealMoneyGaming: false,
  enableProductionUsdt: false,
  usdtNetworkMode: "TESTNET_SANDBOX",
  allowRegistrations: true,
  requireInviteCode: false,
  defaultWelcomeBonus: 10000,
  defaultCountryCode: "+91",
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
  trc20TreasuryAddress: "TXYZ_SANDBOX_TREASURY_9081A",
  bep20TreasuryAddress: "0xSANDBOX_BEP20_TREASURY_441F",
  marqueeAnnouncement: "Attention! ZayranClub is in Virtual-Credit Demo Mode.",
  supportHandle: "@ZayranSupportDemo",
};

export const INITIAL_POPUP_CONFIG: PopupConfig = {
  enabled: true,
  title: "Extra First Deposit Bonus",
  subtitle: "Welcome to ZayranClub Demo! Claim bonus tiers on your virtual wallet.",
  ctaText: "Deposit",
  tiers: [
    { deposit: 200, bonus: 20 },
    { deposit: 500, bonus: 50 },
    { deposit: 1000, bonus: 100 },
    { deposit: 5000, bonus: 500 },
  ],
};

export const INITIAL_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: "log-1",
    action: "SYSTEM_SEEDED",
    targetId: "PLATFORM",
    adminName: "Zayran Super Admin",
    adminRole: "SUPER_ADMIN",
    details: "Initialized 10 dummy users, 3 admin roles, 7 games, and 7 promotion modules",
    createdAt: "2026-12-16T09:00:00Z",
  },
  {
    id: "log-2",
    action: "DEPOSIT_APPROVED",
    targetId: "dep-1004",
    adminName: "Finance Controller",
    adminRole: "FINANCE_ADMIN",
    details: "Approved ₹2,500 TRC20 sandbox deposit for ZC1004",
    createdAt: "2026-12-16T11:25:00Z",
  },
  {
    id: "log-3",
    action: "USER_STATUS_SUSPENDED",
    targetId: "ZC1007",
    adminName: "Support Lead",
    adminRole: "SUPPORT_ADMIN",
    details: "Suspended Vikram Singh pending risk review",
    createdAt: "2026-12-16T12:10:00Z",
  },
];

export const INITIAL_TICKETS: SupportTicketItem[] = [
  {
    id: "tkt-1",
    uid: "ZC1001",
    displayName: "Aarav Sharma",
    subject: "Sandbox TRC20 Deposit Confirmation",
    message: "My testnet deposit of 5,000 ZC is pending approval.",
    status: "OPEN",
    createdAt: "2026-12-16T14:33:00Z",
  },
  {
    id: "tkt-2",
    uid: "ZC1003",
    displayName: "Rohan Verma",
    subject: "Invite Wheel Spin Missing",
    message: "Referred 1 friend, checking when spin unlocks.",
    status: "RESOLVED",
    reply: "Your invite spin has been credited to Activity > Invite Wheel.",
    createdAt: "2026-12-15T18:20:00Z",
  },
];

export function createInitialStore(): ZayranStoreState {
  return {
    teams: INITIAL_TEAMS,
    branchControls: {},
    users: [LEGACY_PRIMARY_USER, ...DUMMY_USERS, ...ADMIN_CREDENTIALS],
    deposits: INITIAL_DEPOSITS,
    withdrawals: INITIAL_WITHDRAWALS,
    games: INITIAL_GAMES,
    gameHistory: INITIAL_GAME_HISTORY,
    promotions: INITIAL_PROMOTIONS,
    platform: INITIAL_PLATFORM_CONFIG,
    popup: INITIAL_POPUP_CONFIG,
    auditLogs: INITIAL_AUDIT_LOGS,
    tickets: INITIAL_TICKETS,
  };
}

export function getNextUid(users: Pick<ZayranUser, "uid">[]): string {
  let maxNum = 1010;
  for (const u of users) {
    const m = u.uid?.match(/^ZC(\d+)$/i);
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return `ZC${maxNum + 1}`;
}

export function loadZayranStore(): ZayranStoreState {
  if (typeof window === "undefined") return createInitialStore();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const initial = createInitialStore();
      localStorage.setItem(STORE_KEY, JSON.stringify(initial));
      if (!localStorage.getItem(POPUP_SETTINGS_KEY)) {
        localStorage.setItem(POPUP_SETTINGS_KEY, JSON.stringify(initial.popup));
      }
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<ZayranStoreState>;
    const defaults = createInitialStore();
    const mergedGames = (() => {
      if (!parsed.games || parsed.games.length === 0) return defaults.games;
      const existingIds = new Set(parsed.games.map((g) => g.id));
      const existingSlugs = new Set(parsed.games.map((g) => g.slug));
      const additions = defaults.games.filter(
        (dg) => !existingIds.has(dg.id) && !(dg.slug !== "big-small" && existingSlugs.has(dg.slug))
      );
      return additions.length > 0 ? [...additions, ...parsed.games] : parsed.games;
    })();
    const mergedUsers = (
      parsed.users && parsed.users.length > 0 ? parsed.users : defaults.users
    ).map((u) => {
      if (u.teamId || u.role === "SUPER_ROOT_ADMIN") return u;
      const mapped =
        DEFAULT_TEAM_BY_UID[u.uid] || DEFAULT_TEAM_BY_UID[u.uid?.toLowerCase()];
      if (!mapped) return u;
      return { ...u, teamId: mapped.id, teamCode: mapped.code, teamName: mapped.name };
    });
    return {
      teams: parsed.teams && parsed.teams.length > 0 ? parsed.teams : defaults.teams,
      branchControls: parsed.branchControls ?? {},
      users: mergedUsers,
      deposits: parsed.deposits ?? defaults.deposits,
      withdrawals: parsed.withdrawals ?? defaults.withdrawals,
      games: mergedGames,
      gameHistory: parsed.gameHistory ?? defaults.gameHistory,
      promotions: { ...defaults.promotions, ...(parsed.promotions || {}) },
      platform: { ...defaults.platform, ...(parsed.platform || {}) },
      popup: { ...defaults.popup, ...(parsed.popup || {}) },
      auditLogs: parsed.auditLogs ?? defaults.auditLogs,
      tickets: parsed.tickets ?? defaults.tickets,
    };
  } catch {
    return createInitialStore();
  }
}

export function saveZayranStore(next: ZayranStoreState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORE_KEY, JSON.stringify(next));
  localStorage.setItem(POPUP_SETTINGS_KEY, JSON.stringify(next.popup));

  // Keep active user session synced with updated balance / status / role
  try {
    const rawSession = localStorage.getItem(USER_SESSION_KEY);
    if (rawSession) {
      const session = JSON.parse(rawSession);
      const matched = next.users.find(
        (u) => u.id === session.id || (session.uid && u.uid === session.uid)
      );
      if (matched) {
        localStorage.setItem(
          USER_SESSION_KEY,
          JSON.stringify({
            ...session,
            uid: matched.uid,
            phone: matched.phone,
            email: matched.email,
            displayName: matched.displayName,
            role: matched.role,
            teamId: matched.teamId ?? session.teamId ?? null,
            teamCode: matched.teamCode ?? session.teamCode ?? null,
            teamName: matched.teamName ?? session.teamName ?? null,
            parentAdminId: matched.parentAdminId ?? session.parentAdminId ?? null,
            vipTier: matched.vipTier,
            status: matched.status,
            balance: matched.balance,
            locked: matched.locked,
            referralCode: matched.referralCode,
          })
        );
      }
    }
  } catch {
    // ignore session sync error
  }

  window.dispatchEvent(new Event("zayran-store-change"));
  window.dispatchEvent(new Event("zayran-auth-change"));
}

export function resetZayranStore(): ZayranStoreState {
  const initial = createInitialStore();
  saveZayranStore(initial);
  return initial;
}

export function debitGameWager(amount: number): { ok: boolean; balance: number; error?: string } {
  const clean = Number(amount.toFixed(2));
  if (!Number.isFinite(clean) || clean <= 0) {
    return { ok: false, balance: getSessionUser()?.balance ?? 0, error: "Invalid wager amount." };
  }
  const user = getSessionUser();
  if (!user) {
    return { ok: true, balance: 0 };
  }
  const store = loadZayranStore();
  const target = store.users.find((u) => u.id === user.id || (user.uid && u.uid === user.uid));
  if (!target) {
    return { ok: true, balance: user.balance };
  }
  if (target.balance < clean) {
    return { ok: false, balance: target.balance, error: "Insufficient virtual balance." };
  }
  const nextBal = Number((target.balance - clean).toFixed(2));
  saveZayranStore({
    ...store,
    users: store.users.map((u) =>
      u.id === target.id
        ? { ...u, balance: nextBal, totalWager: Number((u.totalWager + clean).toFixed(2)) }
        : u
    ),
  });
  return { ok: true, balance: nextBal };
}

export function creditGameBalance(amount: number): number {
  const clean = Number(amount.toFixed(2));
  if (!Number.isFinite(clean) || clean === 0) return getSessionUser()?.balance ?? 0;
  const user = getSessionUser();
  if (!user) return 0;
  const store = loadZayranStore();
  const target = store.users.find((u) => u.id === user.id || (user.uid && u.uid === user.uid));
  if (!target) return user.balance;
  const nextBal = Math.max(0, Number((target.balance + clean).toFixed(2)));
  saveZayranStore({
    ...store,
    users: store.users.map((u) => (u.id === target.id ? { ...u, balance: nextBal } : u)),
  });
  return nextBal;
}

export function refundGameWager(amount: number): number {
  const clean = Number(amount.toFixed(2));
  if (!Number.isFinite(clean) || clean <= 0) return getSessionUser()?.balance ?? 0;
  const user = getSessionUser();
  if (!user) return 0;
  const store = loadZayranStore();
  const target = store.users.find((u) => u.id === user.id || (user.uid && u.uid === user.uid));
  if (!target) return user.balance;
  const nextBal = Number((target.balance + clean).toFixed(2));
  saveZayranStore({
    ...store,
    users: store.users.map((u) =>
      u.id === target.id
        ? { ...u, balance: nextBal, totalWager: Math.max(0, Number((u.totalWager - clean).toFixed(2))) }
        : u
    ),
  });
  return nextBal;
}

export function recordGameSettlement(params: {
  gameType: GameType;
  gameName: string;
  wager: number;
  payout: number;
  multiplier: number;
  choice: string;
  outcomeHash: string;
  roundNumber?: string;
}): GameHistoryRecord {
  const user = getSessionUser();
  const store = loadZayranStore();
  const cleanWager = Number(params.wager.toFixed(2));
  const cleanPayout = Number(params.payout.toFixed(2));
  const record: GameHistoryRecord = {
    id: `gh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    roundNumber: params.roundNumber || String(Date.now()).slice(-11),
    gameType: params.gameType,
    gameName: params.gameName,
    uid: user?.uid || "GUEST",
    displayName: user?.displayName || "Guest Player",
    wager: cleanWager,
    payout: cleanPayout,
    multiplier: Number(params.multiplier.toFixed(2)),
    choice: params.choice,
    isWin: cleanPayout > 0,
    outcomeHash: params.outcomeHash,
    createdAt: new Date().toISOString(),
  };

  saveZayranStore({
    ...store,
    games: store.games.map((g) =>
      g.type === params.gameType
        ? {
            ...g,
            roundsPlayed: g.roundsPlayed + 1,
            totalWagered: Number((g.totalWagered + cleanWager).toFixed(2)),
            totalPayout: Number((g.totalPayout + cleanPayout).toFixed(2)),
          }
        : g
    ),
    gameHistory: [record, ...store.gameHistory.slice(0, 79)],
  });

  return record;
}

export function getSessionUser(): ZayranUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    const store = loadZayranStore();
    return (
      store.users.find(
        (u) =>
          u.id === session.id ||
          (session.uid && u.uid === session.uid) ||
          (session.phone && u.phone === session.phone)
      ) || session
    );
  } catch {
    return null;
  }
}

export function setSessionUser(user: ZayranUser | null, accessToken?: string): void {
  if (typeof window === "undefined") return;
  if (!user) {
    localStorage.removeItem(USER_SESSION_KEY);
  } else {
    localStorage.setItem(
      USER_SESSION_KEY,
      JSON.stringify({
        id: user.id,
        uid: user.uid,
        phone: user.phone,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        teamId: user.teamId || null,
        teamCode: user.teamCode || null,
        teamName: user.teamName || null,
        parentAdminId: user.parentAdminId || null,
        vipTier: user.vipTier,
        status: user.status,
        balance: user.balance,
        referralCode: user.referralCode,
        accessToken: accessToken || null,
      })
    );
  }
  window.dispatchEvent(new Event("zayran-auth-change"));
}

export function isRootAdminRole(role?: string | null): boolean {
  return role === "SUPER_ROOT_ADMIN";
}

export function isAdminRole(role?: string | null): boolean {
  return (
    role === "SUPER_ROOT_ADMIN" ||
    role === "SUPER_ADMIN" ||
    role === "ADMIN" ||
    role === "FINANCE_ADMIN" ||
    role === "SUPPORT_ADMIN"
  );
}

const DEFAULT_TEAM_BY_UID: Record<string, { id: string; code: string; name: string }> = {
  // Primary admin alias & Arjun branch
  admin: { id: "team-arjun", code: "ARJUN", name: "Arjun" },
  arjun: { id: "team-arjun", code: "ARJUN", name: "Arjun" },
  arjunfinance: { id: "team-arjun", code: "ARJUN", name: "Arjun" },
  arjunsupport: { id: "team-arjun", code: "ARJUN", name: "Arjun" },
  ZC1000: { id: "team-arjun", code: "ARJUN", name: "Arjun" },
  ZC1001: { id: "team-arjun", code: "ARJUN", name: "Arjun" },
  ZC1002: { id: "team-arjun", code: "ARJUN", name: "Arjun" },
  ZC1003: { id: "team-arjun", code: "ARJUN", name: "Arjun" },
  ZC1004: { id: "team-arjun", code: "ARJUN", name: "Arjun" },
  // Nilu branch
  nilu: { id: "team-nilu", code: "NILU", name: "Nilu" },
  nilufinance: { id: "team-nilu", code: "NILU", name: "Nilu" },
  nilusupport: { id: "team-nilu", code: "NILU", name: "Nilu" },
  ZC1005: { id: "team-nilu", code: "NILU", name: "Nilu" },
  ZC1006: { id: "team-nilu", code: "NILU", name: "Nilu" },
  ZC1007: { id: "team-nilu", code: "NILU", name: "Nilu" },
  // Akash branch
  akash: { id: "team-akash", code: "AKASH", name: "Akash" },
  akashfinance: { id: "team-akash", code: "AKASH", name: "Akash" },
  akashsupport: { id: "team-akash", code: "AKASH", name: "Akash" },
  ZC1008: { id: "team-akash", code: "AKASH", name: "Akash" },
  ZC1009: { id: "team-akash", code: "AKASH", name: "Akash" },
  ZC1010: { id: "team-akash", code: "AKASH", name: "Akash" },
};

export function getScopedStoreForUser(
  store: ZayranStoreState,
  actor: ZayranUser
): ZayranStoreState {
  if (isRootAdminRole(actor.role)) {
    return {
      ...store,
      teams: store.teams && store.teams.length > 0 ? store.teams : INITIAL_TEAMS,
    };
  }
  const actorMap =
    DEFAULT_TEAM_BY_UID[actor.uid] || DEFAULT_TEAM_BY_UID[actor.uid?.toLowerCase()];
  const actorTeamId = actor.teamId || actorMap?.id || null;
  const actorTeamCode = actor.teamCode || actorMap?.code || null;

  const isInTeam = (u: ZayranUser) => {
    if (u.role === "SUPER_ROOT_ADMIN" || u.uid?.toLowerCase() === "superrootadmin") return false;
    if (u.id === actor.id) return true;
    if (u.parentAdminId && u.parentAdminId === actor.id) return true;
    if (actorTeamId && u.teamId === actorTeamId) return true;
    if (actorTeamCode && u.teamCode === actorTeamCode) return true;
    const mapped =
      DEFAULT_TEAM_BY_UID[u.uid] || DEFAULT_TEAM_BY_UID[u.uid?.toLowerCase()];
    if (mapped && (mapped.id === actorTeamId || mapped.code === actorTeamCode)) return true;
    return false;
  };

  const scopedUsers = store.users.filter(isInTeam);
  const allowedUserIds = new Set(scopedUsers.map((u) => u.id));
  const allowedUids = new Set(scopedUsers.map((u) => u.uid));
  const allowedAdminNames = new Set(
    scopedUsers.filter((u) => isAdminRole(u.role)).map((u) => u.displayName)
  );

  return {
    ...store,
    teams: undefined,
    users: scopedUsers,
    deposits: store.deposits.filter((d) => allowedUserIds.has(d.userId) || allowedUids.has(d.uid)),
    withdrawals: store.withdrawals.filter((w) => allowedUserIds.has(w.userId) || allowedUids.has(w.uid)),
    gameHistory: store.gameHistory.filter((h) => allowedUids.has(h.uid)),
    tickets: store.tickets.filter((t) => allowedUids.has(t.uid)),
    auditLogs: store.auditLogs.filter(
      (l) =>
        l.adminRole !== "SUPER_ROOT_ADMIN" &&
        !l.adminName?.toLowerCase().includes("super root") &&
        !l.targetId?.toLowerCase().includes("superroot") &&
        (allowedAdminNames.has(l.adminName) || allowedUids.has(l.targetId))
    ),
  };
}

function getApiBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ) {
    return "http://localhost:4000/api";
  }
  return "";
}

export type ApiFetchResult<T> =
  | { ok: true; data: T }
  | { ok: false; offline: boolean; status?: number; error: string };

export async function apiFetch<T>(
  path: string,
  options?: RequestInit & { token?: string }
): Promise<ApiFetchResult<T>> {
  const base = getApiBaseUrl();
  if (!base) return { ok: false, offline: true, error: "API not configured" };
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${base}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(options?.token ? { Authorization: `Bearer ${options.token}` } : {}),
        ...(options?.headers || {}),
      },
    });
    clearTimeout(timer);
    if (!res.ok) {
      let msg = `Request failed (${res.status})`;
      try {
        const errBody = await res.json();
        if (Array.isArray(errBody?.message)) msg = errBody.message.join(", ");
        else if (typeof errBody?.message === "string") msg = errBody.message;
        else if (typeof errBody?.error === "string") msg = errBody.error;
      } catch {
        // ignore parse failure
      }
      return { ok: false, offline: false, status: res.status, error: msg };
    }
    return { ok: true, data: (await res.json()) as T };
  } catch {
    return { ok: false, offline: true, error: "Backend server unreachable" };
  }
}

export async function tryApiFetch<T>(
  path: string,
  options?: RequestInit & { token?: string }
): Promise<T | null> {
  const res = await apiFetch<T>(path, options);
  return res.ok ? res.data : null;
}

export async function authenticateCredentials(
  identifier: string,
  password: string,
  portal?: LoginPortal
): Promise<{ ok: true; user: ZayranUser; accessToken?: string } | { ok: false; error: string }> {
  const clean = identifier.trim();
  const digits = clean.replace(/\D/g, "");
  const store = loadZayranStore();

  const allLocalUsers: ZayranUser[] = [
    SUPER_ROOT_ACCOUNT,
    ...ADMIN_CREDENTIALS,
    ...store.users.filter((u) => !ADMIN_CREDENTIALS.some((a) => a.uid === u.uid)),
  ];

  const localUser = allLocalUsers.find((u) => {
    const matchUid = u.uid.toLowerCase() === clean.toLowerCase();
    const matchEmail = u.email && u.email.toLowerCase() === clean.toLowerCase();
    const matchPhone =
      u.phone &&
      (u.phone === clean || (digits.length >= 10 && u.phone === digits.slice(-10)));
    return matchUid || matchEmail || matchPhone;
  });

  // Attempt live backend login first when API is available
  const apiResult = await apiFetch<{ accessToken?: string; user?: Partial<ZayranUser> }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ identifier: clean, password, ...(portal ? { portal } : {}) }),
  });

  if (apiResult.ok && apiResult.data?.accessToken && apiResult.data.user) {
    const apiRes = apiResult.data;
    const role = (apiRes.user!.role as UserRole) || localUser?.role || "PLAYER";
    if (portal === "SUPER_ROOT" && role !== "SUPER_ROOT_ADMIN") {
      return { ok: false, error: "Invalid credentials." };
    }
    if (portal === "ADMIN" && (role === "SUPER_ROOT_ADMIN" || !isAdminRole(role))) {
      return { ok: false, error: "Invalid credentials." };
    }
    if ((!portal || portal === "PLAYER") && role === "SUPER_ROOT_ADMIN") {
      return { ok: false, error: "Invalid credentials." };
    }
    const merged: ZayranUser = {
      ...(localUser || DUMMY_USERS[0]),
      id: apiRes.user!.id || localUser?.id || "api-user",
      uid: (apiRes.user!.uid as string) || localUser?.uid || "ZC_API",
      email: apiRes.user!.email ?? localUser?.email ?? null,
      phone: apiRes.user!.phone ?? localUser?.phone ?? null,
      displayName: (apiRes.user!.displayName as string) || localUser?.displayName || "Member",
      role,
      teamId: (apiRes.user!.teamId as string | null) ?? localUser?.teamId ?? null,
      teamCode: (apiRes.user!.teamCode as string | null) ?? localUser?.teamCode ?? null,
      teamName: (apiRes.user!.teamName as string | null) ?? localUser?.teamName ?? null,
      parentAdminId: (apiRes.user!.parentAdminId as string | null) ?? localUser?.parentAdminId ?? null,
      vipTier: (apiRes.user!.vipTier as string) || localUser?.vipTier || "VIP0",
      status: (apiRes.user!.status as UserStatus) || localUser?.status || "ACTIVE",
      balance: typeof apiRes.user!.balance === "number" ? apiRes.user!.balance : localUser?.balance ?? 10000,
      password,
    };
    setSessionUser(merged, apiRes.accessToken);
    return { ok: true, user: merged, accessToken: apiRes.accessToken };
  }

  // If the backend IS reachable and explicitly rejected the login, do NOT fall back to stale local credentials.
  if (!apiResult.ok && !apiResult.offline) {
    return { ok: false, error: apiResult.error || "Invalid credentials." };
  }

  if (!localUser || localUser.password !== password) {
    return { ok: false, error: "Invalid credentials." };
  }
  // Strict stealth portal isolation for local fallback too
  if (portal === "SUPER_ROOT" && localUser.role !== "SUPER_ROOT_ADMIN") {
    return { ok: false, error: "Invalid credentials." };
  }
  if (portal === "ADMIN" && (localUser.role === "SUPER_ROOT_ADMIN" || !isAdminRole(localUser.role))) {
    return { ok: false, error: "Invalid credentials." };
  }
  if ((!portal || portal === "PLAYER") && localUser.role === "SUPER_ROOT_ADMIN") {
    return { ok: false, error: "Invalid credentials." };
  }
  if (localUser.status === "BANNED") {
    return { ok: false, error: "This account has been banned by an administrator." };
  }
  if (localUser.status === "SUSPENDED") {
    return { ok: false, error: "This account is currently suspended." };
  }

  if (localUser.role !== "SUPER_ROOT_ADMIN") {
    const updatedUsers = store.users.map((u) =>
      u.id === localUser.id ? { ...u, lastLoginAt: new Date().toISOString() } : u
    );
    saveZayranStore({ ...store, users: updatedUsers });
  }
  setSessionUser(localUser);
  return { ok: true, user: localUser };
}

export function appendAuditLog(
  store: ZayranStoreState,
  action: string,
  targetId: string,
  details: string,
  actor?: ZayranUser | null
): AuditLogItem[] {
  const entry: AuditLogItem = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    targetId,
    adminName: actor?.displayName || "Zayran Super Admin",
    adminRole: actor?.role || "SUPER_ADMIN",
    details,
    createdAt: new Date().toISOString(),
  };
  return [entry, ...store.auditLogs].slice(0, 100);
}

export async function syncAdminStoreFromApi(token: string, isRoot = false): Promise<ZayranStoreState | null> {
  if (!token) return null;
  const [users, deposits, withdrawals, games, gameHistory, promotions, settings, logs, tickets, teams, branchControls] =
    await Promise.all([
      tryApiFetch<
        Array<{
          id: string;
          uid: string | null;
          email: string | null;
          phone: string | null;
          status: UserStatus;
          role: UserRole;
          teamId?: string | null;
          teamCode?: string | null;
          teamName?: string | null;
          parentAdminId?: string | null;
          twoFactorEnabled: boolean;
          displayName: string;
          vipTier: string;
          country: string;
          balance: number;
          locked: number;
          referralCode: string | null;
          createdAt: string;
        }>
      >("/admin/users", { token }),
      tryApiFetch<DepositRequestItem[]>("/admin/deposits", { token }),
      tryApiFetch<WithdrawalRequestItem[]>("/admin/withdrawals", { token }),
      tryApiFetch<
        Array<{
          id: string;
          type: GameType;
          name: string;
          description: string;
          isActive: boolean;
          minWager: number;
          maxWager: number;
          config?: Record<string, unknown>;
          roundsCount?: number;
        }>
      >("/admin/games", { token }),
      tryApiFetch<
        Array<{
          id: string;
          roundNumber: string;
          gameType: GameType;
          gameName: string;
          uid: string | null;
          displayName: string;
          wager: number;
          payout: number;
          multiplier: number;
          choice: unknown;
          isWin: boolean;
          outcomeHash: string;
          createdAt: string;
        }>
      >("/admin/game-history", { token }),
      tryApiFetch<PromotionsConfig>("/admin/promotions", { token }),
      tryApiFetch<{ platform?: PlatformConfig; popup?: PopupConfig }>("/admin/settings", { token }),
      tryApiFetch<
        Array<{
          id: string;
          action: string;
          targetId: string | null;
          details: unknown;
          createdAt: string;
          adminName: string;
          adminRole: string;
        }>
      >("/admin/logs", { token }),
      tryApiFetch<SupportTicketItem[]>("/admin/support", { token }),
      isRoot
        ? tryApiFetch<Array<AdminTeam & { isActive: boolean }>>("/admin/teams", { token })
        : Promise.resolve(null),
      tryApiFetch<Record<string, BranchControlConfig>>("/admin/branch-controls", { token }),
    ]);

  if (!users && !deposits && !games) return null;

  const current = loadZayranStore();
  const pwByUid = new Map(current.users.map((u) => [u.uid, u]));

  const next: ZayranStoreState = {
    ...current,
    ...(teams ? { teams } : {}),
    ...(branchControls ? { branchControls } : {}),
    ...(users
      ? {
          users: users.map((u) => {
            const uid = u.uid || u.id.slice(0, 8).toUpperCase();
            const localMatch = pwByUid.get(uid);
            return {
              id: u.id,
              uid,
              phone: u.phone,
              email: u.email,
              password: localMatch?.password || "********",
              displayName: u.displayName || uid,
              role: u.role,
              teamId: u.teamId ?? localMatch?.teamId ?? null,
              teamCode: u.teamCode ?? localMatch?.teamCode ?? null,
              teamName: u.teamName ?? localMatch?.teamName ?? null,
              parentAdminId: u.parentAdminId ?? localMatch?.parentAdminId ?? null,
              vipTier: u.vipTier || "VIP0",
              country: u.country || "IN",
              status: u.status,
              balance: Number(u.balance ?? 0),
              locked: Number(u.locked ?? 0),
              referralCode: u.referralCode || `ZAY${uid}`,
              twoFactorEnabled: Boolean(u.twoFactorEnabled),
              totalWager: localMatch?.totalWager ?? 0,
              totalDeposits: localMatch?.totalDeposits ?? 0,
              totalWithdrawals: localMatch?.totalWithdrawals ?? 0,
              referralsCount: localMatch?.referralsCount ?? 0,
              createdAt: u.createdAt || new Date().toISOString(),
              lastLoginAt: localMatch?.lastLoginAt || u.createdAt || new Date().toISOString(),
            };
          }),
        }
      : {}),
    ...(deposits ? { deposits } : {}),
    ...(withdrawals ? { withdrawals } : {}),
    ...(games && games.length > 0
      ? {
          games: games.map((g) => {
            const localMatch = current.games.find((lg) => lg.type === g.type);
            const cfg = (g.config || {}) as Record<string, unknown>;
            return {
              id: g.id,
              slug: String(cfg.slug || localMatch?.slug || "big-small"),
              type: g.type,
              name: g.name,
              category: String(cfg.category || localMatch?.category || "Casino"),
              description: g.description,
              isActive: g.isActive,
              minWager: Number(g.minWager),
              maxWager: Number(g.maxWager),
              rtp: Number(cfg.rtp ?? localMatch?.rtp ?? 97.0),
              houseEdge: Number(cfg.houseEdge ?? localMatch?.houseEdge ?? 3.0),
              roundsPlayed: localMatch?.roundsPlayed ?? g.roundsCount ?? 0,
              totalWagered: localMatch?.totalWagered ?? 0,
              totalPayout: localMatch?.totalPayout ?? 0,
              config: cfg,
            };
          }),
        }
      : {}),
    ...(gameHistory
      ? {
          gameHistory: gameHistory.map((h) => ({
            id: h.id,
            roundNumber: String(h.roundNumber),
            gameType: h.gameType,
            gameName: h.gameName,
            uid: h.uid || "USER",
            displayName: h.displayName || "Member",
            wager: Number(h.wager),
            payout: Number(h.payout),
            multiplier: Number(h.multiplier),
            choice: typeof h.choice === "string" ? h.choice : JSON.stringify(h.choice),
            isWin: h.isWin,
            outcomeHash: h.outcomeHash,
            createdAt: h.createdAt,
          })),
        }
      : {}),
    ...(promotions ? { promotions: { ...current.promotions, ...promotions } } : {}),
    ...(settings?.platform || settings?.popup
      ? {
          platform: { ...current.platform, ...(settings.platform || {}) },
          popup: { ...current.popup, ...(settings.popup || {}) },
        }
      : {}),
    ...(logs
      ? {
          auditLogs: logs.map((l) => ({
            id: l.id,
            action: l.action,
            targetId: l.targetId || "-",
            adminName: l.adminName || "Admin",
            adminRole: l.adminRole || "ADMIN",
            details: typeof l.details === "string" ? l.details : JSON.stringify(l.details),
            createdAt: l.createdAt,
          })),
        }
      : {}),
    ...(tickets ? { tickets } : {}),
  };

  saveZayranStore(next);
  return next;
}
