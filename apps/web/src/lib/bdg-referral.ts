import { setSessionUser, USER_SESSION_KEY, type ZayranStoreState, type ZayranUser } from "./zayran-store";

export interface AgencyLevelTier {
  level: string;
  levelNumber: number;
  teamNumber: number;
  teamBetting: number;
  teamBettingLabel: string;
  teamDeposit: number;
  teamDepositLabel: string;
}

export const BDG_AGENCY_LEVELS: AgencyLevelTier[] = [
  { level: "L0", levelNumber: 0, teamNumber: 0, teamBetting: 0, teamBettingLabel: "0", teamDeposit: 0, teamDepositLabel: "0" },
  { level: "L1", levelNumber: 1, teamNumber: 5, teamBetting: 500_000, teamBettingLabel: "500K", teamDeposit: 100_000, teamDepositLabel: "100K" },
  { level: "L2", levelNumber: 2, teamNumber: 10, teamBetting: 1_000_000, teamBettingLabel: "1,000K", teamDeposit: 200_000, teamDepositLabel: "200K" },
  { level: "L3", levelNumber: 3, teamNumber: 15, teamBetting: 2_500_000, teamBettingLabel: "2.50M", teamDeposit: 500_000, teamDepositLabel: "500K" },
  { level: "L4", levelNumber: 4, teamNumber: 20, teamBetting: 3_500_000, teamBettingLabel: "3.50M", teamDeposit: 700_000, teamDepositLabel: "700K" },
  { level: "L5", levelNumber: 5, teamNumber: 25, teamBetting: 5_000_000, teamBettingLabel: "5M", teamDeposit: 1_000_000, teamDepositLabel: "1,000K" },
  { level: "L6", levelNumber: 6, teamNumber: 30, teamBetting: 10_000_000, teamBettingLabel: "10M", teamDeposit: 2_000_000, teamDepositLabel: "2M" },
  { level: "L7", levelNumber: 7, teamNumber: 100, teamBetting: 100_000_000, teamBettingLabel: "100M", teamDeposit: 20_000_000, teamDepositLabel: "20M" },
  { level: "L8", levelNumber: 8, teamNumber: 500, teamBetting: 500_000_000, teamBettingLabel: "500M", teamDeposit: 100_000_000, teamDepositLabel: "100M" },
  { level: "L9", levelNumber: 9, teamNumber: 1000, teamBetting: 1_000_000_000, teamBettingLabel: "1,000M", teamDeposit: 200_000_000, teamDepositLabel: "200M" },
  { level: "L10", levelNumber: 10, teamNumber: 5000, teamBetting: 1_500_000_000, teamBettingLabel: "1,500M", teamDeposit: 300_000_000, teamDepositLabel: "300M" },
];

export type BdgRebateCategory = "Lottery" | "Casino" | "Sports" | "Rummy" | "Slots";
export const BDG_REBATE_CATEGORIES: BdgRebateCategory[] = ["Lottery", "Casino", "Sports", "Rummy", "Slots"];

export interface BdgRebateRow {
  level: string;
  rates: [string, string, string, string, string, string];
}

const OTHER_GAME_REBATES: BdgRebateRow[] = [
  { level: "L0", rates: ["0.3%", "0.09%", "0.027%", "0.0081%", "0.00243%", "0.000729%"] },
  { level: "L1", rates: ["0.35%", "0.1225%", "0.042875%", "0.015006%", "0.005252%", "0.001838%"] },
  { level: "L2", rates: ["0.375%", "0.140625%", "0.052734%", "0.019775%", "0.007416%", "0.002781%"] },
  { level: "L3", rates: ["0.4%", "0.16%", "0.064%", "0.0256%", "0.01024%", "0.004096%"] },
  { level: "L4", rates: ["0.425%", "0.180625%", "0.076766%", "0.032625%", "0.013866%", "0.005893%"] },
  { level: "L5", rates: ["0.45%", "0.2025%", "0.091125%", "0.041006%", "0.018453%", "0.008304%"] },
  { level: "L6", rates: ["0.5%", "0.25%", "0.125%", "0.0625%", "0.03125%", "0.015625%"] },
  { level: "L7", rates: ["0.55%", "0.3025%", "0.166375%", "0.091506%", "0.050328%", "0.027681%"] },
  { level: "L8", rates: ["0.6%", "0.36%", "0.216%", "0.1296%", "0.07776%", "0.046656%"] },
  { level: "L9", rates: ["0.65%", "0.4225%", "0.274625%", "0.178506%", "0.116029%", "0.075419%"] },
  { level: "L10", rates: ["0.7%", "0.49%", "0.343%", "0.2401%", "0.16807%", "0.117649%"] },
];

export const BDG_REBATE_TABLE: Record<BdgRebateCategory, BdgRebateRow[]> = {
  Lottery: [
    { level: "L0", rates: ["0.6%", "0.18%", "0.054%", "0.0162%", "0.00486%", "0.001458%"] },
    { level: "L1", rates: ["0.7%", "0.245%", "0.08575%", "0.030012%", "0.010504%", "0.003677%"] },
    { level: "L2", rates: ["0.75%", "0.28125%", "0.105469%", "0.039551%", "0.014832%", "0.005562%"] },
    { level: "L3", rates: ["0.8%", "0.32%", "0.128%", "0.0512%", "0.02048%", "0.008192%"] },
    { level: "L4", rates: ["0.85%", "0.36125%", "0.153531%", "0.065251%", "0.027732%", "0.011786%"] },
    { level: "L5", rates: ["0.9%", "0.405%", "0.18225%", "0.082012%", "0.036906%", "0.016608%"] },
    { level: "L6", rates: ["1%", "0.5%", "0.25%", "0.125%", "0.0625%", "0.03125%"] },
    { level: "L7", rates: ["1.1%", "0.605%", "0.33275%", "0.183013%", "0.100657%", "0.055361%"] },
    { level: "L8", rates: ["1.2%", "0.72%", "0.432%", "0.2592%", "0.15552%", "0.093312%"] },
    { level: "L9", rates: ["1.3%", "0.845%", "0.54925%", "0.357013%", "0.232058%", "0.150838%"] },
    { level: "L10", rates: ["1.4%", "0.98%", "0.686%", "0.4802%", "0.33614%", "0.235298%"] },
  ],
  Casino: OTHER_GAME_REBATES,
  Sports: OTHER_GAME_REBATES,
  Rummy: OTHER_GAME_REBATES,
  Slots: OTHER_GAME_REBATES,
};

export const BDG_PROMOTION_RULES = [
  "There are 6 subordinate levels in inviting friends: A invites B (L1 of A), B invites C (L1 of B & L2 of A), up to Level 6.",
  "Invitees must register via your invitation link or manually enter your invitation code to become your Level 1 subordinate.",
  "After your invitee registers and completes a deposit, commission rewards are generated automatically.",
  "Yesterday's commission calculation begins daily at 01:00 and is automatically credited to your wallet balance.",
  "Commission rates depend on your daily agency level: Number of Teams (cumulative depositors), Team Betting, and Team Deposit.",
  "Percentage depends on membership level (L0–L10) and game type (Lottery, Casino, Sports, Rummy, Slots). See Rebate Ratio.",
  "TOP20 commission rankings receive an extra separate performance bonus.",
  "Final interpretation belongs to ZayranClub.",
];

export const BDG_INVITATION_BONUS_TIERS = [
  { id: 1, label: "Bonus 1", invitees: 1, minDeposit: 300, reward: 55 },
  { id: 2, label: "Bonus 2", invitees: 3, minDeposit: 300, reward: 155 },
  { id: 3, label: "Bonus 3", invitees: 10, minDeposit: 300, reward: 555 },
  { id: 4, label: "Bonus 4", invitees: 30, minDeposit: 300, reward: 1555 },
  { id: 5, label: "Bonus 5", invitees: 60, minDeposit: 300, reward: 2955 },
  { id: 6, label: "Bonus 6", invitees: 100, minDeposit: 300, reward: 5655 },
  { id: 7, label: "Bonus 7", invitees: 200, minDeposit: 300, reward: 11555 },
  { id: 8, label: "Bonus 8", invitees: 500, minDeposit: 300, reward: 28555 },
  { id: 9, label: "Bonus 9", invitees: 1000, minDeposit: 300, reward: 58555 },
  { id: 10, label: "Bonus 10", invitees: 5000, minDeposit: 300, reward: 365555 },
  { id: 11, label: "Bonus 11", invitees: 10000, minDeposit: 300, reward: 765555 },
  { id: 12, label: "Bonus 12", invitees: 20000, minDeposit: 300, reward: 1655555 },
  { id: 13, label: "Bonus 13", invitees: 50000, minDeposit: 300, reward: 3655555 },
];

export const BDG_ATTENDANCE_TIERS = [
  { day: 1, accumulated: 300, reward: 7 },
  { day: 2, accumulated: 1000, reward: 20 },
  { day: 3, accumulated: 3000, reward: 100 },
  { day: 4, accumulated: 8000, reward: 200 },
  { day: 5, accumulated: 20000, reward: 450 },
  { day: 6, accumulated: 80000, reward: 2400 },
  { day: 7, accumulated: 200000, reward: 6400 },
];

export const BDG_JACKPOT_TABLE = [
  { betRange: "₹30–₹99.99", m20: "₹50.00", m30: "₹100.00", m40: "₹150.00", m60: "₹250.00" },
  { betRange: "₹100–₹99,999", m20: "₹100.00", m30: "₹200.00", m40: "₹300.00", m60: "₹500.00" },
];

const LOTTERY_NUMERIC_RATES = [0.006, 0.0018, 0.00054, 0.000162, 0.0000486, 0.00001458];

export interface SubordinateNode {
  user: ZayranUser;
  tier: number;
  depositAmount: number;
  depositCount: number;
  hasFirstDeposit: boolean;
  betAmount: number;
  commission: number;
}

export interface UserReferralSummary {
  agencyLevel: AgencyLevelTier;
  direct: {
    registers: number;
    depositCount: number;
    depositAmount: number;
    firstDepositors: number;
    betAmount: number;
  };
  team: {
    registers: number;
    depositCount: number;
    depositAmount: number;
    firstDepositors: number;
    betAmount: number;
  };
  yesterdayCommission: number;
  weekCommission: number;
  totalCommission: number;
  tierSummary: Array<{
    tier: number;
    members: number;
    depositors: number;
    depositAmount: number;
    betAmount: number;
    commission: number;
  }>;
  subordinates: SubordinateNode[];
}

export function computeUserReferralSummary(
  store: ZayranStoreState,
  targetUser: ZayranUser | null
): UserReferralSummary {
  if (!targetUser) {
    return {
      agencyLevel: BDG_AGENCY_LEVELS[0],
      direct: { registers: 0, depositCount: 0, depositAmount: 0, firstDepositors: 0, betAmount: 0 },
      team: { registers: 0, depositCount: 0, depositAmount: 0, firstDepositors: 0, betAmount: 0 },
      yesterdayCommission: 0,
      weekCommission: 0,
      totalCommission: 0,
      tierSummary: [1, 2, 3, 4, 5, 6].map((tier) => ({
        tier,
        members: 0,
        depositors: 0,
        depositAmount: 0,
        betAmount: 0,
        commission: 0,
      })),
      subordinates: [],
    };
  }

  // BFS up to 6 tiers using parentAdminId
  const tierMap = new Map<string, number>();
  let frontier = [targetUser.id];
  for (let tier = 1; tier <= 6; tier++) {
    if (frontier.length === 0) break;
    const next: string[] = [];
    for (const u of store.users) {
      if (u.id !== targetUser.id && u.parentAdminId && frontier.includes(u.parentAdminId) && !tierMap.has(u.id)) {
        tierMap.set(u.id, tier);
        next.push(u.id);
      }
    }
    frontier = next;
  }

  const subordinates: SubordinateNode[] = [];
  for (const u of store.users) {
    const tier = tierMap.get(u.id);
    if (!tier) continue;
    const approvedDeps = store.deposits.filter(
      (d) => (d.userId === u.id || d.uid === u.uid) && (d.status === "APPROVED" || d.status === "COMPLETED")
    );
    const depositAmount = Math.max(
      u.totalDeposits || 0,
      approvedDeps.reduce((sum, d) => sum + Number(d.amount || 0), 0)
    );
    const depositCount = approvedDeps.length > 0 ? approvedDeps.length : depositAmount > 0 ? 1 : 0;
    const betAmount = Number(u.totalWager || 0);
    const rate = LOTTERY_NUMERIC_RATES[tier - 1] ?? 0;
    const commission = Number((betAmount * rate).toFixed(2));
    subordinates.push({
      user: u,
      tier,
      depositAmount,
      depositCount,
      hasFirstDeposit: depositAmount > 0,
      betAmount,
      commission,
    });
  }

  const directSubs = subordinates.filter((s) => s.tier === 1);
  const direct = {
    registers: directSubs.length,
    depositCount: directSubs.filter((s) => s.depositCount > 0).length,
    depositAmount: Number(directSubs.reduce((sum, s) => sum + s.depositAmount, 0).toFixed(2)),
    firstDepositors: directSubs.filter((s) => s.hasFirstDeposit).length,
    betAmount: Number(directSubs.reduce((sum, s) => sum + s.betAmount, 0).toFixed(2)),
  };

  const team = {
    registers: subordinates.length,
    depositCount: subordinates.filter((s) => s.depositCount > 0).length,
    depositAmount: Number(subordinates.reduce((sum, s) => sum + s.depositAmount, 0).toFixed(2)),
    firstDepositors: subordinates.filter((s) => s.hasFirstDeposit).length,
    betAmount: Number(subordinates.reduce((sum, s) => sum + s.betAmount, 0).toFixed(2)),
  };

  const totalCommission = Number(subordinates.reduce((sum, s) => sum + s.commission, 0).toFixed(2));
  const tierSummary = [1, 2, 3, 4, 5, 6].map((tier) => {
    const rows = subordinates.filter((s) => s.tier === tier);
    return {
      tier,
      members: rows.length,
      depositors: rows.filter((r) => r.depositCount > 0).length,
      depositAmount: Number(rows.reduce((sum, r) => sum + r.depositAmount, 0).toFixed(2)),
      betAmount: Number(rows.reduce((sum, r) => sum + r.betAmount, 0).toFixed(2)),
      commission: Number(rows.reduce((sum, r) => sum + r.commission, 0).toFixed(2)),
    };
  });

  let agencyLevel = BDG_AGENCY_LEVELS[0];
  for (const lvl of BDG_AGENCY_LEVELS) {
    if (
      team.depositCount >= lvl.teamNumber &&
      team.betAmount >= lvl.teamBetting &&
      team.depositAmount >= lvl.teamDeposit
    ) {
      agencyLevel = lvl;
    }
  }

  return {
    agencyLevel,
    direct,
    team,
    yesterdayCommission: totalCommission,
    weekCommission: totalCommission,
    totalCommission,
    tierSummary,
    subordinates,
  };
}

export const ADMIN_RETURN_SESSION_KEY = "zayran_admin_return_session";

export function startImpersonatingUser(adminUser: ZayranUser, targetUser: ZayranUser) {
  try {
    const rawCurrent = localStorage.getItem(USER_SESSION_KEY);
    if (rawCurrent) {
      localStorage.setItem(ADMIN_RETURN_SESSION_KEY, rawCurrent);
    } else {
      localStorage.setItem(ADMIN_RETURN_SESSION_KEY, JSON.stringify(adminUser));
    }
    setSessionUser(targetUser);
  } catch {
    // ignore
  }
}

export function getImpersonatingAdmin(): ZayranUser | null {
  try {
    const raw = localStorage.getItem(ADMIN_RETURN_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ZayranUser;
  } catch {
    return null;
  }
}

export function exitImpersonation(): ZayranUser | null {
  try {
    const raw = localStorage.getItem(ADMIN_RETURN_SESSION_KEY);
    localStorage.removeItem(ADMIN_RETURN_SESSION_KEY);
    if (!raw) return null;
    const admin = JSON.parse(raw) as ZayranUser & { accessToken?: string };
    localStorage.setItem(USER_SESSION_KEY, raw);
    window.dispatchEvent(new Event("zayran-auth-change"));
    return admin;
  } catch {
    return null;
  }
}
