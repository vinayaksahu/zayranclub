import {
  USER_SESSION_KEY,
  setSessionUser,
  type ZayranStoreState,
  type ZayranUser,
} from "./zayran-store";

/* ============================================================
 * BDG-MATCHED STATIC TABLES & RULES
 * ============================================================ */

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
  "There are 6 subordinate levels in inviting friends: if A invites B, B is Level 1 of A; if B invites C, C is Level 1 of B and Level 2 of A; continuing up to Level 6.",
  "When inviting friends to register, they must register via your invitation link or enter your invitation code manually so they become your Level 1 subordinate.",
  "After the invitee registers with your invitation code and completes a deposit, the commission reward is calculated automatically.",
  "Yesterday's commission calculation starts daily at 01:00. After settlement, commissions are credited directly to your wallet and viewable in Commission detail.",
  "Commission rates depend on daily agency level: Number of Teams (cumulative downline depositors), Team Betting, and Team Deposit amount.",
  "Percentage depends on membership level (L0–L10) and game type (Lottery, Casino, Sports, Rummy, Slots). See Rebate ratio for the full table.",
  "TOP20 commission rankings receive a separate random performance bonus.",
  "Final interpretation of the Promotion Partner Program belongs to ZayranClub.",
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

export const BDG_INVITATION_BONUS_RULES = [
  "Only invitees who register using your invitation link or code count as valid subordinates.",
  "Each invitee must complete a cumulative deposit of at least ₹300.00 to qualify for Bonus 1 through Bonus 13.",
  "Claimed invitation rewards are credited directly to your wallet balance within 10 minutes (instant in ZayranClub).",
  "Both the invitee count target and the per-account ₹300.00 deposit requirement must be met to unlock each tier.",
  "Duplicate accounts, same-device farming, or abusive referrals will result in reward disqualification.",
  "Unclaimed bonuses and event records may expire after the promotional period ends.",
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

export const BDG_ATTENDANCE_RULES = [
  "The higher the number of consecutive sign-in days, the more rewards you receive, up to ₹6,400 on Day 7.",
  "You must meet the cumulative deposit requirement from Day 1 onwards to unlock each daily sign-in tier.",
  "Players with no deposit history cannot claim attendance bonuses.",
  "If a consecutive sign-in day is missed, the streak resets back to Day 1.",
  "The daily check-in reward can be claimed once per calendar day (00:00–23:59).",
  "Bonus amounts are credited directly to your main wallet balance.",
];

export interface WeeklyPassTier {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  instantCashback: number;
  dailyReward: number;
  days: number;
  enabled: boolean;
}

export const BDG_WEEKLY_PASS_TIERS: WeeklyPassTier[] = [
  {
    id: "PASS_1500",
    name: "₹1,500 Weekly Pass",
    price: 1500,
    originalPrice: 1760,
    instantCashback: 1200,
    dailyReward: 80,
    days: 7,
    enabled: true,
  },
  {
    id: "PASS_3000",
    name: "₹3,000 Weekly Pass",
    price: 3000,
    originalPrice: 3550,
    instantCashback: 2500,
    dailyReward: 150,
    days: 7,
    enabled: true,
  },
];

export const BDG_WEEKLY_PASS_RULES = [
  "Weekly Pass is purchased using your main wallet account balance.",
  "Instant cashback is credited to your wallet immediately upon pass activation.",
  "Claim daily rebates for 7 consecutive days starting the day after purchase.",
  "Missed daily rebates are forfeited and cannot be claimed retroactively.",
  "The pass expires at 23:59:59 on the 7th day after activation.",
  "Only one active Weekly Pass may be held at a time per account.",
  "ZayranClub reserves the right to adjust promotional pass terms at any time.",
];

export interface BdgVipTier {
  level: number;
  name: string;
  expRequired: number;
  maintenanceExp: number;
  levelUpBonus: number;
  monthlyBonus: number;
  rebateRate: string;
  rebatePct: number;
}

export const BDG_VIP_LEVELS: BdgVipTier[] = [
  { level: 0, name: "VIP0", expRequired: 0, maintenanceExp: 0, levelUpBonus: 0, monthlyBonus: 0, rebateRate: "0.05%", rebatePct: 0.05 },
  { level: 1, name: "VIP1", expRequired: 3_000, maintenanceExp: 1_000, levelUpBonus: 60, monthlyBonus: 5, rebateRate: "0.05%", rebatePct: 0.05 },
  { level: 2, name: "VIP2", expRequired: 30_000, maintenanceExp: 10_000, levelUpBonus: 180, monthlyBonus: 30, rebateRate: "0.05%", rebatePct: 0.05 },
  { level: 3, name: "VIP3", expRequired: 400_000, maintenanceExp: 100_000, levelUpBonus: 690, monthlyBonus: 90, rebateRate: "0.10%", rebatePct: 0.1 },
  { level: 4, name: "VIP4", expRequired: 4_000_000, maintenanceExp: 1_000_000, levelUpBonus: 1_890, monthlyBonus: 300, rebateRate: "0.10%", rebatePct: 0.1 },
  { level: 5, name: "VIP5", expRequired: 20_000_000, maintenanceExp: 5_000_000, levelUpBonus: 6_900, monthlyBonus: 900, rebateRate: "0.10%", rebatePct: 0.1 },
  { level: 6, name: "VIP6", expRequired: 80_000_000, maintenanceExp: 20_000_000, levelUpBonus: 16_900, monthlyBonus: 2_900, rebateRate: "0.15%", rebatePct: 0.15 },
  { level: 7, name: "VIP7", expRequired: 300_000_000, maintenanceExp: 75_000_000, levelUpBonus: 39_000, monthlyBonus: 6_900, rebateRate: "0.15%", rebatePct: 0.15 },
  { level: 8, name: "VIP8", expRequired: 1_000_000_000, maintenanceExp: 250_000_000, levelUpBonus: 99_000, monthlyBonus: 16_900, rebateRate: "0.15%", rebatePct: 0.15 },
  { level: 9, name: "VIP9", expRequired: 5_000_000_000, maintenanceExp: 1_000_000_000, levelUpBonus: 189_000, monthlyBonus: 36_900, rebateRate: "0.20%", rebatePct: 0.2 },
  { level: 10, name: "VIP10", expRequired: 9_999_999_999, maintenanceExp: 2_000_000_000, levelUpBonus: 699_000, monthlyBonus: 169_000, rebateRate: "0.30%", rebatePct: 0.3 },
];

export const BDG_VIP_RULES = [
  "Every ₹1 wagered earns 1 EXP toward your VIP upgrade progress.",
  "VIP upgrades are processed sequentially (no leapfrogging levels).",
  "Level-up reward can be claimed once upon reaching each new VIP level.",
  "Monthly VIP reward settles at 02:00 on the 1st day of every month.",
  "To maintain your current VIP tier, complete the 30-day maintenance EXP target; otherwise your tier drops by 1 level.",
  "Higher VIP tiers unlock increased real-time betting rebate rates (0.05% up to 0.30%) across Slots, Casino, Lottery, and PVC.",
];

export const BDG_JACKPOT_TABLE = [
  { betRange: "₹30–₹99.99", m20: "₹50.00", m30: "₹100.00", m40: "₹150.00", m60: "₹250.00" },
  { betRange: "₹100–₹99,999", m20: "₹100.00", m30: "₹200.00", m40: "₹300.00", m60: "₹500.00" },
];

export const BDG_JACKPOT_RULES = [
  "When you win a Super Jackpot multiplier (20X or higher) on qualifying games, you automatically receive an extra Super Jackpot bonus.",
  "Unclaimed jackpot bonuses remain valid for 30 days from the winning timestamp.",
  "Use 'Receive in batches' to claim all pending Super Jackpot rewards in one click.",
  "Higher wager brackets (₹100+) pay double the multiplier bonus across all tiers.",
];

export const BDG_WINNING_STARS = [
  { name: "Mem***819", game: "Win Go 1Min", multiplier: "62.5X", reward: 500, time: "2m ago" },
  { name: "Mem***402", game: "Aviator", multiplier: "44.2X", reward: 300, time: "7m ago" },
  { name: "Mem***115", game: "Slots 777", multiplier: "31.0X", reward: 200, time: "14m ago" },
  { name: "Mem***763", game: "Lucky Jet", multiplier: "24.8X", reward: 100, time: "21m ago" },
  { name: "Mem***528", game: "Chicken Road", multiplier: "68.0X", reward: 500, time: "34m ago" },
];

export const BDG_LUCKY_10_DAYS_TIERS = [
  { range: "₹60,000 – ₹99,999", reward: 301 },
  { range: "₹100,000 – ₹199,999", reward: 601 },
  { range: "₹200,000 – ₹299,999", reward: 1_201 },
  { range: "₹300,000 – ₹499,999", reward: 1_801 },
  { range: "₹500,000 – ₹999,999", reward: 3_001 },
  { range: "₹1,000,000 – ₹1,999,999", reward: 6_801 },
  { range: "₹2,000,000 – ₹4,999,999", reward: 15_001 },
  { range: "₹5,000,000 – ₹9,999,999", reward: 35_001 },
  { range: "₹10,000,000 – ₹19,999,999", reward: 68_001 },
  { range: "₹20,000,000 – ₹29,999,999", reward: 145_001 },
  { range: "₹30,000,000 – ₹49,999,999", reward: 225_001 },
  { range: "₹50,000,000+", reward: 380_001 },
];

export interface BdgEventBanner {
  id: string;
  title: string;
  img: string;
  dateRange: string;
  tag: string;
  active: boolean;
  summary: string;
  href?: string;
  tiers?: Array<{ label: string; reward: string }>;
  rules?: string[];
}

export const BDG_DEFAULT_EVENT_BANNERS: BdgEventBanner[] = [
  {
    id: "226",
    title: "Christmas New Member Welcome Bonus",
    img: "/daman/activity/banner-0.png",
    dateRange: "23 Dec 2026 – 07 Jan 2027",
    tag: "NEW",
    active: true,
    summary: "New members get extra bonuses on their 1st, 2nd, and 3rd single recharge (₹100–₹500), credited the next day.",
    tiers: [
      { label: "1st Single Recharge (₹100–₹500)", reward: "10% Bonus" },
      { label: "2nd Single Recharge (₹100–₹500)", reward: "12% Bonus" },
      { label: "3rd Single Recharge (₹100–₹500)", reward: "15% Bonus" },
    ],
    rules: [
      "Available exclusively to newly registered accounts during the event window.",
      "Bonus is credited automatically the next day after recharge verification.",
    ],
  },
  {
    id: "225",
    title: "Christmas Recharge Bonus",
    img: "/daman/activity/banner-1.png",
    dateRange: "23 Dec 2026 – 07 Jan 2027",
    tag: "HOT",
    active: true,
    summary: "Daily cumulative recharge unlocks escalating cash bonus rewards automatically.",
    tiers: [
      { label: "Daily ₹2,000 – ₹4,999", reward: "₹81" },
      { label: "Daily ₹5,000 – ₹9,999", reward: "₹161" },
      { label: "Daily ₹10,000 – ₹19,999", reward: "₹381" },
      { label: "Daily ₹20,000 – ₹49,999", reward: "₹881" },
      { label: "Daily ₹50,000+", reward: "₹1,661" },
    ],
  },
  {
    id: "weekly-pass",
    title: "Weekly Pass Rebate",
    img: "/daman/activity/banner-2.png",
    dateRange: "Ongoing",
    tag: "PASS",
    active: true,
    href: "/activity/weekly-pass",
    summary: "Unlock instant cashback plus 7 consecutive days of daily rewards with the ₹1,500 or ₹3,000 Weekly Pass.",
  },
  {
    id: "103",
    title: "LUCKY 10 Days Recharge Bonus",
    img: "/daman/activity/banner-3.png",
    dateRange: "Periods: 1–10 · 11–20 · 21–30/31",
    tag: "VIP",
    active: true,
    summary: "Cumulative deposits across each 10-day cycle pay out huge rewards on the 1st, 11th, and 21st of every month.",
    tiers: BDG_LUCKY_10_DAYS_TIERS.map((t) => ({
      label: t.range,
      reward: `₹${t.reward.toLocaleString("en-IN")}`,
    })),
  },
  {
    id: "spin-iphone",
    title: "Lucky Spin to Win iPhone Duo",
    img: "/daman/activity/banner-4.png",
    dateRange: "Ongoing",
    tag: "SPIN",
    active: true,
    href: "/turntable",
    summary: "Invite friends to collect free spins on the Invite Wheel and cash out ₹500 prizes or flagship rewards.",
  },
  {
    id: "invite-bonus-banner",
    title: "Invitation Bonus",
    img: "/daman/activity/banner-5.png",
    dateRange: "2024-05-03 – 2099-05-03",
    tag: "AGENT",
    active: true,
    href: "/activity/invitation-bonus",
    summary: "Invite friends to register and deposit ₹300+ each to earn up to ₹3,655,555 across 13 bonus tiers.",
  },
  {
    id: "wingo-lottery",
    title: "30S / 1 Minute Lottery Game",
    img: "/daman/activity/banner-6.png",
    dateRange: "Live 24/7",
    tag: "LIVE",
    active: true,
    href: "/games/big-small",
    summary: "Play fast 30-second, 1-minute, 3-minute, and 5-minute Win Go rounds with instant settlement.",
  },
  {
    id: "aviator-bonus",
    title: "Aviator Bonus",
    img: "/daman/activity/banner-4.png",
    dateRange: "Ongoing",
    tag: "GAME",
    active: true,
    href: "/games/aviator",
    summary: "Catch high multipliers in Aviator to stack automatic Super Jackpot extra bonuses on top of your winnings.",
  },
  {
    id: "super-jackpot-banner",
    title: "Super Jackpot Coming",
    img: "/daman/activity/banner-3.png",
    dateRange: "Valid 30 days after win",
    tag: "JACKPOT",
    active: true,
    href: "/activity/super-jackpot",
    summary: "Hit 20X, 30X, 40X, or 60X+ multipliers to claim extra bonuses from ₹50 up to ₹500 per winning round.",
  },
  {
    id: "daily-rebate-vip",
    title: "Unlimited Daily Cash Rebate",
    img: "/daman/activity/banner-2.png",
    dateRange: "Daily Auto-Wash 01:00",
    tag: "VIP",
    active: true,
    href: "/vip",
    summary: "Upgrade your VIP tier to unlock up to 0.30% unlimited real-time rebate across Lottery, Casino, and Slots.",
  },
  {
    id: "mystery-bonus",
    title: "Mystery Random Bonus",
    img: "/daman/activity/banner-5.png",
    dateRange: "Weekly Drop",
    tag: "SURPRISE",
    active: true,
    summary: "Active players receive random surprise cash drops in their Notification inbox every week.",
    rules: [
      "Random bonus eligibility is based on weekly activity and valid turnover.",
      "Notifications appear automatically inside Account → Notification.",
    ],
  },
  {
    id: "invite-earn",
    title: "Invite Friends, Earn Cash Rewards",
    img: "/daman/activity/banner-0.png",
    dateRange: "Long-term Program",
    tag: "REFERRAL",
    active: true,
    href: "/promotion",
    summary: "Build a 6-tier agency network and earn permanent daily commissions up to 1.4% on Lottery turnover.",
  },
];

export const BDG_AVATARS = [
  "/daman/avatars/1.png",
  "/daman/avatars/2.png",
  "/daman/avatars/4.png",
  "/daman/avatars/8.png",
  "/daman/avatars/10.png",
  "/daman/avatars/13.png",
  "/daman/avatars/15.png",
  "/daman/avatars/17.png",
  "/daman/avatars/18.png",
  "/daman/avatars/19.png",
];

export const BDG_GUIDE_STEPS = [
  { step: 1, title: "How to Register", desc: "Open the signup page using an invitation link (the invite code auto-fills!), enter your phone number, set a secure password, and tap Register." },
  { step: 2, title: "How to Deposit", desc: "Go to Account → Deposit or Wallet, choose UPI / USDT (TRC20/BEP20) / AR Pay, enter the amount, and submit your deposit request." },
  { step: 3, title: "How to Play Win Go & Games", desc: "Select Win Go (30s/1m/3m/5m), Aviator, or any game from Home. Pick your prediction and amount before the countdown locks." },
  { step: 4, title: "How to Earn Agency Commissions", desc: "Open Promotion → Invitation Link, share your QR poster or code. Earn 6-tier daily commissions across L0–L10 levels automatically at 01:00." },
  { step: 5, title: "How to Unlock Invitation Bonus", desc: "Invite friends who deposit ₹300+ each to claim 13 progressive bonus tiers in Activity → Invitation Bonus (₹55 up to ₹3,655,555)." },
  { step: 6, title: "How to Withdraw & Use Safe", desc: "Transfer idle funds into Safe for daily interest (0.1%/day) or submit a withdrawal via Account → Withdraw." },
];

/* ============================================================
 * PERSISTENT EXTENDED STATE (SHARED BETWEEN PLAYER & ADMIN)
 * ============================================================ */

export const BDG_EXT_STORAGE_KEY = "zayran_bdg_ext_v1";

export interface BdgTransaction {
  id: string;
  userId: string;
  uid: string;
  type:
    | "DEPOSIT"
    | "WITHDRAW"
    | "BET"
    | "WIN"
    | "AGENT_COMMISSION"
    | "REBATE"
    | "VIP_REWARD"
    | "INVITATION_BONUS"
    | "ATTENDANCE_BONUS"
    | "WEEKLY_PASS"
    | "GIFT"
    | "JACKPOT"
    | "SAFE_IN"
    | "SAFE_OUT";
  title: string;
  amount: number; // positive credit, negative debit
  status: "COMPLETED" | "PENDING" | "EXPIRED";
  createdAt: string;
}

export interface BdgNotification {
  id: string;
  tab: "notification" | "site";
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface BdgCoupon {
  id: string;
  code: string;
  title: string;
  amount: number;
  minDeposit: number;
  status: "UNUSED" | "USED" | "EXPIRED";
  expiresAt: string;
  createdAt: string;
}

export interface BdgUserExt {
  avatar: string;
  safeBalance: number;
  safeInterestEarned: number;
  safeHistory: Array<{ id: string; type: "IN" | "OUT" | "INTEREST"; amount: number; createdAt: string }>;
  attendanceStreak: number;
  attendanceAccumulated: number;
  attendanceLastDate: string | null;
  attendanceHistory: Array<{ id: string; day: number; reward: number; createdAt: string }>;
  claimedInviteBonusIds: number[];
  inviteBonusRecords: Array<{ id: string; tierId: number; amount: number; status: "RECEIVED"; createdAt: string }>;
  activeWeeklyPass: {
    tierId: string;
    name: string;
    price: number;
    dailyReward: number;
    days: number;
    purchasedAt: string;
    claimedDates: string[];
  } | null;
  weeklyPassHistory: Array<{ id: string; label: string; amount: number; createdAt: string }>;
  rebateClaimedToday: number;
  rebateTotal: number;
  rebateHistory: Array<{
    id: string;
    category: string;
    betAmount: number;
    ratePct: number;
    amount: number;
    status: "Completed";
    createdAt: string;
  }>;
  giftHistory: Array<{ id: string; code: string; rewardText: string; createdAt: string }>;
  jackpotClaims: Array<{ id: string; game: string; multiplier: string; amount: number; status: "RECEIVED" | "PENDING"; createdAt: string }>;
  vipClaimedLevelUps: number[];
  vipLastMonthlyClaimMonth: string | null;
  coupons: BdgCoupon[];
  notifications: BdgNotification[];
  transactions: BdgTransaction[];
  language: "en" | "hi";
}

export interface BdgGlobalClaimLog {
  id: string;
  userId: string;
  uid: string;
  displayName: string;
  kind:
    | "INVITATION_BONUS"
    | "ATTENDANCE_BONUS"
    | "WEEKLY_PASS"
    | "REBATE"
    | "GIFT"
    | "JACKPOT"
    | "VIP_REWARD"
    | "SAFE";
  label: string;
  amount: number;
  createdAt: string;
}

export interface BdgExtStore {
  users: Record<string, BdgUserExt>;
  eventBanners: BdgEventBanner[];
  weeklyPassTiers: WeeklyPassTier[];
  siteAnnouncements: Array<{ id: string; title: string; body: string; createdAt: string }>;
  couponTemplates: Array<{ code: string; title: string; amount: number; minDeposit: number; expiresAt: string }>;
  claimLogs: BdgGlobalClaimLog[];
}

export function defaultUserExt(): BdgUserExt {
  const now = new Date().toISOString();
  return {
    avatar: "/daman/avatars/1.png",
    safeBalance: 0,
    safeInterestEarned: 0,
    safeHistory: [],
    attendanceStreak: 0,
    attendanceAccumulated: 0,
    attendanceLastDate: null,
    attendanceHistory: [],
    claimedInviteBonusIds: [],
    inviteBonusRecords: [],
    activeWeeklyPass: null,
    weeklyPassHistory: [],
    rebateClaimedToday: 0,
    rebateTotal: 0,
    rebateHistory: [],
    giftHistory: [],
    jackpotClaims: [],
    vipClaimedLevelUps: [],
    vipLastMonthlyClaimMonth: null,
    coupons: [],
    notifications: [
      {
        id: "n-welcome",
        tab: "notification",
        title: "Welcome to ZayranClub",
        body: "Enjoy 6-tier agency commissions, 13-tier invitation bonuses, VIP rebates, and daily attendance rewards!",
        read: false,
        createdAt: now,
      },
    ],
    transactions: [],
    language: "en",
  };
}

export function defaultBdgExtStore(): BdgExtStore {
  const now = new Date().toISOString();
  return {
    users: {},
    eventBanners: BDG_DEFAULT_EVENT_BANNERS,
    weeklyPassTiers: BDG_WEEKLY_PASS_TIERS,
    siteAnnouncements: [
      {
        id: "ann-wd",
        title: "About Withdrawal",
        body: "Withdrawals are processed 24/7 via USDT (TRC20/BEP20), UPI, Bank Card, and AR Pay. Ensure your account details match.",
        createdAt: now,
      },
      {
        id: "ann-dep",
        title: "About Recharge",
        body: "Always submit the exact amount displayed on the recharge page and attach the UTR/TX hash if delayed.",
        createdAt: now,
      },
    ],
    couponTemplates: [
      {
        code: "WELCOME50",
        title: "New Member Top-Up Coupon",
        amount: 50,
        minDeposit: 500,
        expiresAt: "2027-12-31",
      },
    ],
    claimLogs: [],
  };
}

export function loadBdgExt(): BdgExtStore {
  if (typeof window === "undefined") return defaultBdgExtStore();
  try {
    const raw = localStorage.getItem(BDG_EXT_STORAGE_KEY);
    if (!raw) return defaultBdgExtStore();
    const parsed = JSON.parse(raw) as Partial<BdgExtStore>;
    const def = defaultBdgExtStore();
    return {
      users: parsed.users || {},
      eventBanners: parsed.eventBanners && parsed.eventBanners.length > 0 ? parsed.eventBanners : def.eventBanners,
      weeklyPassTiers: parsed.weeklyPassTiers && parsed.weeklyPassTiers.length > 0 ? parsed.weeklyPassTiers : def.weeklyPassTiers,
      siteAnnouncements: parsed.siteAnnouncements || def.siteAnnouncements,
      couponTemplates: parsed.couponTemplates || def.couponTemplates,
      claimLogs: parsed.claimLogs || [],
    };
  } catch {
    return defaultBdgExtStore();
  }
}

export function saveBdgExt(next: BdgExtStore): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(BDG_EXT_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("zayran-bdg-ext-change"));
  } catch {
    // ignore storage quota errors
  }
}

export function getUserExt(ext: BdgExtStore, userId: string | undefined | null): BdgUserExt {
  const key = userId || "guest";
  const existing = ext.users[key];
  const base = defaultUserExt();
  return existing ? { ...base, ...existing } : base;
}

export function updateUserExt(
  userId: string | undefined | null,
  updater: (prev: BdgUserExt, ext: BdgExtStore) => BdgUserExt,
  claimLog?: Omit<BdgGlobalClaimLog, "id" | "createdAt">
): BdgExtStore {
  const key = userId || "guest";
  const ext = loadBdgExt();
  const prev = getUserExt(ext, key);
  const updatedUser = updater(prev, ext);
  const next: BdgExtStore = {
    ...ext,
    users: {
      ...ext.users,
      [key]: updatedUser,
    },
    claimLogs: claimLog
      ? [
          {
            ...claimLog,
            id: `clm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            createdAt: new Date().toISOString(),
          },
          ...ext.claimLogs.slice(0, 199),
        ]
      : ext.claimLogs,
  };
  saveBdgExt(next);
  return next;
}

export function pushGlobalNotification(
  userIds: string[],
  notification: { tab: "notification" | "site"; title: string; body: string }
) {
  const ext = loadBdgExt();
  const now = new Date().toISOString();
  const users = { ...ext.users };
  for (const uid of userIds) {
    const prev = getUserExt(ext, uid);
    users[uid] = {
      ...prev,
      notifications: [
        {
          id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          tab: notification.tab,
          title: notification.title,
          body: notification.body,
          read: false,
          createdAt: now,
        },
        ...prev.notifications,
      ].slice(0, 60),
    };
  }
  saveBdgExt({
    ...ext,
    users,
    siteAnnouncements:
      notification.tab === "site"
        ? [
            { id: `ann-${Date.now()}`, title: notification.title, body: notification.body, createdAt: now },
            ...ext.siteAnnouncements,
          ]
        : ext.siteAnnouncements,
  });
}

export function grantCouponToUsers(
  userIds: string[],
  coupon: { code: string; title: string; amount: number; minDeposit: number; expiresAt: string }
) {
  const ext = loadBdgExt();
  const now = new Date().toISOString();
  const users = { ...ext.users };
  for (const uid of userIds) {
    const prev = getUserExt(ext, uid);
    users[uid] = {
      ...prev,
      coupons: [
        {
          id: `cpn-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          code: coupon.code.toUpperCase(),
          title: coupon.title,
          amount: coupon.amount,
          minDeposit: coupon.minDeposit,
          status: "UNUSED",
          expiresAt: coupon.expiresAt,
          createdAt: now,
        },
        ...prev.coupons,
      ],
      notifications: [
        {
          id: `ntf-cpn-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          tab: "notification" as const,
          title: `Top-Up Coupon Received: ₹${coupon.amount}`,
          body: `Use coupon ${coupon.code.toUpperCase()} on deposits of ₹${coupon.minDeposit}+ before ${coupon.expiresAt}.`,
          read: false,
          createdAt: now,
        },
        ...prev.notifications,
      ].slice(0, 60),
    };
  }
  saveBdgExt({ ...ext, users });
}

/* ============================================================
 * REFERRAL, VIP & GAME STATS COMPUTATION
 * ============================================================ */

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

  const tierMap = new Map<string, number>();
  let frontier = [targetUser.id];
  for (let tier = 1; tier <= 6; tier++) {
    if (frontier.length === 0) break;
    const next: string[] = [];
    for (const u of store.users) {
      if (
        u.id !== targetUser.id &&
        u.parentAdminId &&
        frontier.includes(u.parentAdminId) &&
        !tierMap.has(u.id)
      ) {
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

export function computeUserVipInfo(exp: number) {
  let current = BDG_VIP_LEVELS[0];
  for (const tier of BDG_VIP_LEVELS) {
    if (exp >= tier.expRequired) current = tier;
  }
  const next = BDG_VIP_LEVELS[current.level + 1] || null;
  const pct = next
    ? Math.min(100, Math.round(((exp - current.expRequired) / Math.max(1, next.expRequired - current.expRequired)) * 100))
    : 100;
  return { current, next, exp, pct };
}

/* ============================================================
 * ADMIN IMPERSONATION HELPERS
 * ============================================================ */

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
