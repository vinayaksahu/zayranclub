"use client";

import React from "react";
import {
  Users,
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  Gamepad2,
  Gift,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  ArrowRight,
  KeyRound,
} from "lucide-react";
import { ZayranStoreState } from "@/lib/zayran-store";

interface AdminDashboardSectionProps {
  store: ZayranStoreState;
  canApproveFinance?: boolean;
  onNavigate: (tab: string) => void;
  onQuickApproveDeposit: (id: string) => void;
  onQuickRejectDeposit: (id: string) => void;
  onQuickApproveWithdrawal: (id: string) => void;
  onQuickRejectWithdrawal: (id: string) => void;
}

const WEEKLY_SERIES = [
  { day: "Thu", deposits: 42000, withdrawals: 18500, wager: 185000 },
  { day: "Fri", deposits: 58000, withdrawals: 22000, wager: 240000 },
  { day: "Sat", deposits: 76500, withdrawals: 31200, wager: 325000 },
  { day: "Sun", deposits: 69000, withdrawals: 27400, wager: 298000 },
  { day: "Mon", deposits: 51200, withdrawals: 19800, wager: 215000 },
  { day: "Tue", deposits: 63400, withdrawals: 24600, wager: 268000 },
  { day: "Wed", deposits: 84500, withdrawals: 34000, wager: 362000 },
];

export function AdminDashboardSection({
  store,
  canApproveFinance = true,
  onNavigate,
  onQuickApproveDeposit,
  onQuickRejectDeposit,
  onQuickApproveWithdrawal,
  onQuickRejectWithdrawal,
}: AdminDashboardSectionProps) {
  const players = store.users.filter((u) => u.role === "PLAYER");
  const adminStaffCount = store.users.filter((u) => u.role !== "PLAYER").length;
  const activePlayers = players.filter((u) => u.status === "ACTIVE").length;
  const totalWalletBalance = players.reduce((acc, u) => acc + u.balance, 0);

  const pendingDeposits = store.deposits.filter((d) => d.status === "PENDING");
  const pendingDepositsSum = pendingDeposits.reduce((acc, d) => acc + d.amount, 0);
  const pendingWithdrawals = store.withdrawals.filter((w) => w.status === "PENDING");
  const pendingWithdrawalsSum = pendingWithdrawals.reduce((acc, w) => acc + w.amount, 0);

  const totalWagered = store.games.reduce((acc, g) => acc + g.totalWagered, 0);
  const totalPayout = store.games.reduce((acc, g) => acc + g.totalPayout, 0);
  const totalRounds = store.games.reduce((acc, g) => acc + g.roundsPlayed, 0);
  const activeGamesCount = store.games.filter((g) => g.isActive).length;

  const activePromoModules = [
    store.promotions.activityAward.enabled,
    store.promotions.invitationBonus.enabled,
    store.promotions.bettingRebate.enabled,
    store.promotions.superJackpot.enabled,
    store.promotions.inviteWheel.enabled,
    store.promotions.gifts.enabled,
    store.promotions.attendanceBonus.enabled,
  ].filter(Boolean).length;

  const maxChartVal = Math.max(...WEEKLY_SERIES.map((d) => d.deposits));

  const kpis = [
    {
      label: "Total Players",
      value: players.length.toString(),
      sub: `${activePlayers} Active • ${players.length - activePlayers} Restricted`,
      icon: Users,
      accent: "bg-indigo-50 text-indigo-600",
      target: "users",
    },
    {
      label: "Player Wallet Pool",
      value: `₹${totalWalletBalance.toLocaleString("en-IN")}`,
      sub: `${store.platform.currencyCode} Virtual Demo Credits`,
      icon: Wallet,
      accent: "bg-emerald-50 text-emerald-600",
      target: "users",
    },
    {
      label: "Pending Deposits",
      value: `${pendingDeposits.length} (₹${pendingDepositsSum.toLocaleString("en-IN")})`,
      sub: "Awaiting testnet confirmation",
      icon: ArrowDownToLine,
      accent: "bg-amber-50 text-amber-600",
      target: "deposits",
    },
    {
      label: "Pending Withdrawals",
      value: `${pendingWithdrawals.length} (₹${pendingWithdrawalsSum.toLocaleString("en-IN")})`,
      sub: "Sandbox payout approval queue",
      icon: ArrowUpFromLine,
      accent: "bg-rose-50 text-rose-600",
      target: "withdrawals",
    },
    {
      label: "Gross Wager Volume",
      value: `₹${(totalWagered / 100000).toFixed(2)}L`,
      sub: `${totalRounds.toLocaleString("en-IN")} settled rounds`,
      icon: TrendingUp,
      accent: "bg-sky-50 text-sky-600",
      target: "games",
    },
    {
      label: "House Edge Margin",
      value: `₹${(totalWagered - totalPayout).toLocaleString("en-IN")}`,
      sub: `${(((totalWagered - totalPayout) / Math.max(1, totalWagered)) * 100).toFixed(2)}% net GGR`,
      icon: Gamepad2,
      accent: "bg-purple-50 text-purple-600",
      target: "games",
    },
    {
      label: "Active Games",
      value: `${activeGamesCount} / ${store.games.length}`,
      sub: "Win Go, Crash, Andar Bahar, Mines, Rummy",
      icon: Gamepad2,
      accent: "bg-teal-50 text-teal-600",
      target: "games",
    },
    {
      label: "Active Promotions",
      value: `${activePromoModules} / 7`,
      sub: `${store.promotions.gifts.codes.filter((c) => c.active).length} active gift codes`,
      icon: Gift,
      accent: "bg-orange-50 text-orange-600",
      target: "promotions",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Operational Alert Strip */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 shadow-sm">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
              {store.platform.usdtNetworkMode}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold">
              Real-Money: {store.platform.enableRealMoneyGaming ? "ON" : "DISABLED"}
            </span>
            {store.platform.maintenanceMode && (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-bold">
                MAINTENANCE MODE ACTIVE
              </span>
            )}
          </div>
          <h2 className="text-base sm:text-lg font-bold">
            {store.platform.platformName} Operations Overview
          </h2>
          <p className="text-xs text-slate-300">
            {players.length} players, {adminStaffCount} admin staff, {store.games.length} games, and{" "}
            {activePromoModules} / 7 promotion engines are live.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={() => onNavigate("users")}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 transition-colors min-h-[40px]"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-300" />
            User IDs &amp; PWs
          </button>
          <button
            onClick={() => onNavigate("settings")}
            className="px-3.5 py-2 rounded-xl daman-gradient text-white text-xs font-bold flex items-center gap-1.5 shadow min-h-[40px]"
          >
            Configure Platform <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Responsive KPI Grid: 2 cols mobile, 3 cols tablet, 4 cols desktop */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              onClick={() => onNavigate(k.target)}
              className="text-left bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-xs hover:border-[#f95959]/40 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-semibold text-slate-500 leading-snug">
                  {k.label}
                </span>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${k.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-base sm:text-xl font-extrabold text-slate-900 tabular-nums truncate">
                  {k.value}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 truncate">{k.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Analytics Row: 7-Day Cashflow Chart + Game Volume Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                7-Day Sandbox Deposit vs Withdrawal Flow
              </h3>
              <p className="text-xs text-slate-500">
                Daily virtual credit inflow vs payout settlement (ZC)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#18b660]" /> Deposits
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#f95959]" /> Withdrawals
              </span>
            </div>
          </div>

          <div className="h-48 sm:h-52 flex items-end justify-between gap-2 sm:gap-3 pt-4 border-b border-slate-100 pb-2">
            {WEEKLY_SERIES.map((d) => {
              const depHeight = Math.max(12, Math.round((d.deposits / maxChartVal) * 100));
              const wdrHeight = Math.max(8, Math.round((d.withdrawals / maxChartVal) * 100));
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-1 h-full">
                    <div
                      title={`Deposits: ₹${d.deposits.toLocaleString("en-IN")}`}
                      style={{ height: `${depHeight}%` }}
                      className="w-3 sm:w-4 rounded-t-md bg-gradient-to-t from-emerald-500 to-emerald-400"
                    />
                    <div
                      title={`Withdrawals: ₹${d.withdrawals.toLocaleString("en-IN")}`}
                      style={{ height: `${wdrHeight}%` }}
                      className="w-3 sm:w-4 rounded-t-md bg-gradient-to-t from-[#f95959] to-[#ff9a8e]"
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Games Performance &amp; RTP
              </h3>
              <p className="text-xs text-slate-500">Top titles by wager volume</p>
            </div>
            <button
              onClick={() => onNavigate("games")}
              className="text-xs font-bold text-[#f95959] hover:underline"
            >
              Manage All
            </button>
          </div>

          <div className="space-y-2.5">
            {store.games.slice(0, 5).map((g) => {
              const pct = Math.min(100, Math.round((g.totalWagered / Math.max(1, totalWagered)) * 100 * 2.2));
              return (
                <div key={g.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          g.isActive ? "bg-emerald-500" : "bg-slate-300"
                        }`}
                      />
                      <span className="font-semibold text-slate-800 truncate">{g.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="text-[11px] text-slate-500">RTP {g.rtp}%</span>
                      <span className="font-bold text-slate-900">
                        ₹{(g.totalWagered / 1000).toFixed(0)}k
                      </span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full daman-gradient"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Queues & Audit Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Pending Deposits & Withdrawals Quick Action */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              Pending Finance Approvals
            </h3>
            <div className="flex gap-3 text-xs font-bold">
              <button onClick={() => onNavigate("deposits")} className="text-emerald-600 hover:underline">
                Deposits ({pendingDeposits.length})
              </button>
              <button onClick={() => onNavigate("withdrawals")} className="text-[#f95959] hover:underline">
                Withdrawals ({pendingWithdrawals.length})
              </button>
            </div>
          </div>

          {pendingDeposits.length === 0 && pendingWithdrawals.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-slate-50 text-xs text-slate-500">
              All pending deposit and withdrawal queues are cleared.
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingDeposits.slice(0, 3).map((d) => (
                <div
                  key={d.id}
                  className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                        DEPOSIT • {d.network}
                      </span>
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {d.displayName} ({d.uid})
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1 tabular-nums">
                      Amount: <span className="font-bold text-emerald-700">₹{d.amount.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                  {canApproveFinance && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => onQuickApproveDeposit(d.id)}
                        className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1 min-h-[38px]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => onQuickRejectDeposit(d.id)}
                        className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center justify-center gap-1 min-h-[38px]"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {pendingWithdrawals.slice(0, 3).map((w) => (
                <div
                  key={w.id}
                  className="p-3 rounded-xl bg-rose-50/50 border border-rose-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[10px] font-bold">
                        WITHDRAW • {w.network}
                      </span>
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {w.displayName} ({w.uid})
                      </span>
                      {w.amount >= store.platform.highRiskWithdrawalThreshold && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center gap-0.5">
                          <ShieldAlert className="w-3 h-3" /> High Value
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 mt-1 tabular-nums truncate">
                      Amount: <span className="font-bold text-rose-700">₹{w.amount.toLocaleString("en-IN")}</span> • To:{" "}
                      <span className="font-mono text-[11px]">{w.targetAddress}</span>
                    </div>
                  </div>
                  {canApproveFinance && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => onQuickApproveWithdrawal(w.id)}
                        className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1 min-h-[38px]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Payout
                      </button>
                      <button
                        onClick={() => onQuickRejectWithdrawal(w.id)}
                        className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center justify-center gap-1 min-h-[38px]"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Audit Logs */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">Recent Audit Logs</h3>
            <button
              onClick={() => onNavigate("logs")}
              className="text-xs font-bold text-[#f95959] hover:underline"
            >
              View All
            </button>
          </div>

          <div className="space-y-2">
            {store.auditLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800 truncate">{log.action}</span>
                  <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                    {new Date(log.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 truncate">{log.details}</div>
                <div className="text-[10px] text-slate-400">
                  By {log.adminName} ({log.adminRole})
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
