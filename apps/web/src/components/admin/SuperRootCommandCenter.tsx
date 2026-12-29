"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  Ban,
  CheckCircle2,
  Copy,
  DollarSign,
  ExternalLink,
  Eye,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Moon,
  PauseCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sun,
  TrendingUp,
  Unlock,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import {
  AdminTeam,
  BranchControlConfig,
  ManagedGame,
  PlatformConfig,
  PopupConfig,
  PromotionsConfig,
  RequestStatus,
  UsdtNetwork,
  UserRole,
  UserStatus,
  ZayranStoreState,
  ZayranUser,
  getNextUid,
  isAdminRole,
} from "@/lib/zayran-store";
import { AdminSettingsSection } from "./AdminSettingsSection";
import { AdminGamesSection } from "./AdminGamesSection";
import { AdminPromotionsSection } from "./AdminPromotionsSection";

type RootTab =
  | "branches"
  | "inspector"
  | "search"
  | "config"
  | "wallet"
  | "logs"
  | "usdt";

interface SuperRootCommandCenterProps {
  rootUser: ZayranUser;
  store: ZayranStoreState;
  onRefresh: () => void;
  onSignOut: () => void;
  onEnterBranch: (team: AdminTeam) => void;
  onCreateTeam: (payload: {
    code: string;
    name: string;
    adminPassword: string;
    financePassword: string;
    supportPassword: string;
  }) => Promise<void> | void;
  onUpdateTeam: (
    teamId: string,
    patch: { name?: string; isActive?: boolean; depositsEnabled?: boolean; withdrawalsEnabled?: boolean }
  ) => Promise<void> | void;
  onCreateUser: (payload: {
    uid: string;
    phone: string;
    email: string;
    password: string;
    displayName: string;
    role: UserRole;
    vipTier: string;
    country: string;
    initialBalance: number;
    teamId?: string;
  }) => Promise<void> | void;
  onUpdateUser: (
    userId: string,
    patch: Partial<Pick<ZayranUser, "status" | "vipTier" | "role" | "displayName" | "twoFactorEnabled">>
  ) => Promise<void> | void;
  onAdjustWallet: (
    userId: string,
    direction: "CREDIT" | "DEBIT",
    amount: number,
    reason: string
  ) => Promise<void> | void;
  onResetPassword: (userId: string, newPassword: string) => Promise<void> | void;
  onApproveDeposit: (id: string, txHash?: string, notes?: string) => Promise<void> | void;
  onRejectDeposit: (id: string, notes?: string) => Promise<void> | void;
  onApproveWithdrawal: (id: string, txHash?: string, notes?: string) => Promise<void> | void;
  onRejectWithdrawal: (id: string, notes?: string) => Promise<void> | void;
  onUpdateGame: (gameId: string, patch: Partial<ManagedGame>) => Promise<void> | void;
  onCreateGame: (game: ManagedGame) => void;
  onSavePromotions: (promotions: PromotionsConfig) => Promise<void> | void;
  onSaveSettings: (platform: PlatformConfig, popup: PopupConfig) => Promise<void> | void;
  onResetDemoData: () => void;
  onReplyTicket: (ticketId: string, reply: string) => Promise<void> | void;
  onBroadcast: (title: string, message: string) => Promise<void> | void;
}

export function SuperRootCommandCenter({
  rootUser,
  store,
  onRefresh,
  onSignOut,
  onEnterBranch,
  onCreateTeam,
  onUpdateTeam,
  onCreateUser,
  onUpdateUser,
  onAdjustWallet,
  onResetPassword,
  onApproveDeposit,
  onRejectDeposit,
  onApproveWithdrawal,
  onRejectWithdrawal,
  onUpdateGame,
  onCreateGame,
  onSavePromotions,
  onSaveSettings,
  onResetDemoData,
  onReplyTicket,
  onBroadcast,
}: SuperRootCommandCenterProps) {
  const [dark, setDark] = useState(true);
  const [tab, setTab] = useState<RootTab>("branches");
  const [refreshing, setRefreshing] = useState(false);

  // Branch search & create/edit modals
  const [branchSearch, setBranchSearch] = useState("");
  const [showCreateBranch, setShowCreateBranch] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newAdmPw, setNewAdmPw] = useState("Team@2026");
  const [newFinPw, setNewFinPw] = useState("Fin@2026");
  const [newSupPw, setNewSupPw] = useState("Sup@2026");
  const [createBranchErr, setCreateBranchErr] = useState("");
  const [copiedId, setCopiedId] = useState("");

  const [editBranchModal, setEditBranchModal] = useState<AdminTeam | null>(null);
  const [editBranchName, setEditBranchName] = useState("");
  const [pwModalUser, setPwModalUser] = useState<ZayranUser | null>(null);
  const [pwInput, setPwInput] = useState("");
  const [pwErr, setPwErr] = useState("");

  // Branch Inspector state
  const teams = store.teams || [];
  const branchControls = store.branchControls || {};
  const [inspectedTeamId, setInspectedTeamId] = useState(teams[0]?.id || "");
  const [inspectorSub, setInspectorSub] = useState<"members" | "deposits" | "withdrawals" | "games" | "logs">("members");
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [staffRole, setStaffRole] = useState<UserRole>("FINANCE_ADMIN");
  const [staffName, setStaffName] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPw, setStaffPw] = useState("Staff@2026");
  const [staffErr, setStaffErr] = useState("");

  // Universal Member Search
  const [memberQuery, setMemberQuery] = useState("");
  const [memberBranchFilter, setMemberBranchFilter] = useState("ALL");
  const [memberRoleFilter, setMemberRoleFilter] = useState("ALL");
  const [memberStatusFilter, setMemberStatusFilter] = useState<"ALL" | UserStatus>("ALL");

  // Global System Config subtab
  const [configSub, setConfigSub] = useState<"platform" | "games" | "promotions">("platform");

  // Manual Balance Credit / Debit
  const [walletSearch, setWalletSearch] = useState("");
  const [walletUserId, setWalletUserId] = useState("");
  const [walletDir, setWalletDir] = useState<"CREDIT" | "DEBIT">("CREDIT");
  const [walletAmount, setWalletAmount] = useState("500");
  const [walletReason, setWalletReason] = useState("Super Root manual adjustment");
  const [walletErr, setWalletErr] = useState("");

  // Surveillance & Logs
  const [logSearch, setLogSearch] = useState("");
  const [logActionFilter, setLogActionFilter] = useState("ALL");
  const [logSub, setLogSub] = useState<"logs" | "tickets" | "broadcast">("logs");
  const [ticketReplyDraft, setTicketReplyDraft] = useState<Record<string, string>>({});
  const [broadcastTitle, setBroadcastTitle] = useState("ZayranClub System Notice");
  const [broadcastMsg, setBroadcastMsg] = useState("");

  // USDT BEP-20 / TRC-20 Deposits & Branch Control
  const [usdtMode, setUsdtMode] = useState<"deposits" | "withdrawals">("deposits");
  const [usdtNetwork, setUsdtNetwork] = useState<"ALL" | UsdtNetwork>("ALL");
  const [usdtStatus, setUsdtStatus] = useState<"ALL" | RequestStatus>("ALL");
  const [usdtBranch, setUsdtBranch] = useState("ALL");
  const [txModal, setTxModal] = useState<{ kind: "dep" | "wdr"; id: string; action: "APPROVE" | "REJECT"; uid: string; amount: number; network: string } | null>(null);
  const [txHashInput, setTxHashInput] = useState("");
  const [txNotesInput, setTxNotesInput] = useState("");

  // --- Computed Global Stats ---
  const allPlayers = useMemo(() => store.users.filter((u) => u.role === "PLAYER"), [store.users]);
  const activePlayers = useMemo(() => allPlayers.filter((u) => u.status === "ACTIVE").length, [allPlayers]);
  const approvedDepositsTotal = useMemo(
    () =>
      store.deposits
        .filter((d) => d.status === "APPROVED" || d.status === "COMPLETED")
        .reduce((s, d) => s + d.amount, 0),
    [store.deposits]
  );
  const completedWithdrawalsTotal = useMemo(
    () =>
      store.withdrawals
        .filter((w) => w.status === "APPROVED" || w.status === "COMPLETED")
        .reduce((s, w) => s + w.amount, 0),
    [store.withdrawals]
  );
  const totalReservePending = useMemo(
    () =>
      store.withdrawals
        .filter((w) => w.status === "PENDING")
        .reduce((s, w) => s + w.amount, 0),
    [store.withdrawals]
  );

  const branchSummaries = useMemo(() => {
    const q = branchSearch.trim().toLowerCase();
    return teams
      .map((team) => {
        const users = store.users.filter(
          (u) => u.role !== "SUPER_ROOT_ADMIN" && (u.teamId === team.id || u.teamCode === team.code)
        );
        const owner =
          users.find((u) => u.id === team.ownerAdminId) ||
          users.find((u) => u.role === "ADMIN") ||
          null;
        const finance = users.find((u) => u.role === "FINANCE_ADMIN") || null;
        const support = users.find((u) => u.role === "SUPPORT_ADMIN") || null;
        const subAdmins = users.filter((u) => u.role === "FINANCE_ADMIN" || u.role === "SUPPORT_ADMIN");
        const members = users.filter((u) => u.role === "PLAYER");
        const memberIds = new Set(members.map((m) => m.id));
        const memberUids = new Set(members.map((m) => m.uid));
        const deps = store.deposits.filter((d) => memberIds.has(d.userId) || memberUids.has(d.uid));
        const wdrs = store.withdrawals.filter((w) => memberIds.has(w.userId) || memberUids.has(w.uid));
        const depApproved = deps
          .filter((d) => d.status === "APPROVED" || d.status === "COMPLETED")
          .reduce((s, d) => s + d.amount, 0);
        const wdrCompleted = wdrs
          .filter((w) => w.status === "APPROVED" || w.status === "COMPLETED")
          .reduce((s, w) => s + w.amount, 0);
        const pendingDeps = deps.filter((d) => d.status === "PENDING");
        const pendingWdrs = wdrs.filter((w) => w.status === "PENDING");
        const cfg: BranchControlConfig = branchControls[team.id] || {
          depositsEnabled: team.depositsEnabled ?? true,
          withdrawalsEnabled: team.withdrawalsEnabled ?? true,
        };
        return {
          team,
          owner,
          finance,
          support,
          subAdmins,
          members,
          activeMembers: members.filter((m) => m.status === "ACTIVE").length,
          walletPool: members.reduce((s, m) => s + m.balance, 0),
          deps,
          wdrs,
          depApproved,
          wdrCompleted,
          pendingDepsCount: pendingDeps.length,
          pendingWdrsCount: pendingWdrs.length,
          controls: cfg,
        };
      })
      .filter((b) => {
        if (!q) return true;
        return (
          b.team.name.toLowerCase().includes(q) ||
          b.team.code.toLowerCase().includes(q) ||
          (b.owner?.email || "").toLowerCase().includes(q) ||
          (b.owner?.uid || "").toLowerCase().includes(q)
        );
      });
  }, [teams, store.users, store.deposits, store.withdrawals, branchControls, branchSearch]);

  const effectiveInspectedId =
    branchSummaries.find((b) => b.team.id === inspectedTeamId)?.team.id ||
    teams[0]?.id ||
    "";
  const inspected = useMemo(() => {
    const team = teams.find((t) => t.id === effectiveInspectedId);
    if (!team) return null;
    const users = store.users.filter(
      (u) => u.role !== "SUPER_ROOT_ADMIN" && (u.teamId === team.id || u.teamCode === team.code)
    );
    const owner =
      users.find((u) => u.id === team.ownerAdminId) ||
      users.find((u) => u.role === "ADMIN") ||
      null;
    const subAdmins = users.filter((u) => u.role === "FINANCE_ADMIN" || u.role === "SUPPORT_ADMIN");
    const members = users.filter((u) => u.role === "PLAYER");
    const memberIds = new Set(members.map((m) => m.id));
    const memberUids = new Set(members.map((m) => m.uid));
    const staffNames = new Set(users.filter((u) => isAdminRole(u.role)).map((u) => u.displayName));
    return {
      team,
      owner,
      subAdmins,
      members,
      deposits: store.deposits.filter((d) => memberIds.has(d.userId) || memberUids.has(d.uid)),
      withdrawals: store.withdrawals.filter((w) => memberIds.has(w.userId) || memberUids.has(w.uid)),
      gameHistory: store.gameHistory.filter((g) => memberUids.has(g.uid)),
      auditLogs: store.auditLogs.filter(
        (l) => staffNames.has(l.adminName) || memberUids.has(l.targetId) || l.targetId === team.code
      ),
      controls: branchControls[team.id] || {
        depositsEnabled: team.depositsEnabled ?? true,
        withdrawalsEnabled: team.withdrawalsEnabled ?? true,
      },
    };
  }, [teams, effectiveInspectedId, store, branchControls]);

  const filteredGlobalUsers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    return store.users.filter((u) => {
      if (u.role === "SUPER_ROOT_ADMIN") return false;
      if (memberBranchFilter !== "ALL" && u.teamId !== memberBranchFilter && u.teamCode !== memberBranchFilter) {
        return false;
      }
      if (memberRoleFilter !== "ALL" && u.role !== memberRoleFilter) return false;
      if (memberStatusFilter !== "ALL" && u.status !== memberStatusFilter) return false;
      if (!q) return true;
      return (
        u.uid.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q) ||
        (u.teamCode || "").toLowerCase().includes(q)
      );
    });
  }, [store.users, memberQuery, memberBranchFilter, memberRoleFilter, memberStatusFilter]);

  const walletCandidates = useMemo(() => {
    const q = walletSearch.trim().toLowerCase();
    return store.users.filter((u) => {
      if (u.role === "SUPER_ROOT_ADMIN") return false;
      if (!q) return true;
      return (
        u.uid.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q)
      );
    });
  }, [store.users, walletSearch]);

  const selectedWalletUser =
    store.users.find((u) => u.id === walletUserId) || walletCandidates[0] || null;

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return store.auditLogs.filter((l) => {
      if (logActionFilter !== "ALL" && !l.action.includes(logActionFilter)) return false;
      if (!q) return true;
      return (
        l.action.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q) ||
        l.adminName.toLowerCase().includes(q) ||
        l.targetId.toLowerCase().includes(q)
      );
    });
  }, [store.auditLogs, logSearch, logActionFilter]);

  const filteredUsdtRows = useMemo(() => {
    const list = usdtMode === "deposits" ? store.deposits : store.withdrawals;
    return list.filter((row) => {
      if (usdtNetwork !== "ALL" && row.network !== usdtNetwork) return false;
      if (usdtStatus !== "ALL" && row.status !== usdtStatus) return false;
      if (usdtBranch !== "ALL") {
        const usr = store.users.find((u) => u.id === row.userId || u.uid === row.uid);
        if (usr?.teamId !== usdtBranch && usr?.teamCode !== usdtBranch) return false;
      }
      return true;
    });
  }, [usdtMode, usdtNetwork, usdtStatus, usdtBranch, store.deposits, store.withdrawals, store.users]);

  const triggerRefresh = () => {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 600);
  };

  const handleCreateBranchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateBranchErr("");
    const clean = newCode.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_");
    if (clean.length < 3) {
      setCreateBranchErr("Branch code must be at least 3 characters.");
      return;
    }
    if (newAdmPw.length < 6 || newFinPw.length < 6 || newSupPw.length < 6) {
      setCreateBranchErr("All passwords must be at least 6 characters.");
      return;
    }
    await onCreateTeam({
      code: clean,
      name: newName.trim() || clean,
      adminPassword: newAdmPw,
      financePassword: newFinPw,
      supportPassword: newSupPw,
    });
    setNewCode("");
    setNewName("");
    setShowCreateBranch(false);
  };

  const handleAddStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffErr("");
    if (!inspected) return;
    if (!staffName.trim() || (!staffPhone.trim() && !staffEmail.trim())) {
      setStaffErr("Name and phone or email are required.");
      return;
    }
    if (staffPw.length < 6) {
      setStaffErr("Password must be at least 6 characters.");
      return;
    }
    const uid =
      staffRole === "PLAYER"
        ? getNextUid(store.users)
        : `${inspected.team.code.toLowerCase()}_${staffRole === "FINANCE_ADMIN" ? "fin" : "sup"}_${Date.now().toString().slice(-3)}`;
    await onCreateUser({
      uid,
      phone: staffPhone.trim(),
      email: staffEmail.trim(),
      password: staffPw,
      displayName: staffName.trim(),
      role: staffRole,
      vipTier: staffRole === "PLAYER" ? "VIP0" : "VIP4",
      country: "IN",
      initialBalance: staffRole === "PLAYER" ? 10000 : 25000,
      teamId: inspected.team.id,
    });
    setStaffName("");
    setStaffPhone("");
    setStaffEmail("");
    setShowAddStaff(false);
  };

  // --- Theme classes ---
  const bgPage = dark ? "bg-[#060911] text-slate-100" : "bg-[#f3f5fa] text-slate-900";
  const cardCls = dark
    ? "bg-[#0d1321] border border-slate-800/90"
    : "bg-white border border-slate-200/90 shadow-xs";
  const subCardCls = dark
    ? "bg-[#080d18] border border-slate-800/80"
    : "bg-slate-50 border border-slate-200";
  const mutedText = dark ? "text-slate-400" : "text-slate-500";
  const inputCls = dark
    ? "bg-[#080d18] border border-slate-700/80 text-white placeholder:text-slate-500 focus:border-rose-500"
    : "bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-rose-500";

  const tabs: { id: RootTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "branches", label: `Sub-Admin Branches (${teams.length})`, icon: Layers },
    { id: "inspector", label: "Branch Inspector", icon: Eye },
    { id: "search", label: "Universal Member Search", icon: Search },
    { id: "config", label: "Global System Config", icon: Sliders },
    { id: "wallet", label: "Manual Balance Credit / Debit", icon: DollarSign },
    { id: "logs", label: "Surveillance & Activity Logs", icon: Activity },
    { id: "usdt", label: "USDT BEP-20 Deposits & Branch Control", icon: Zap },
  ];

  const getTeamCode = (teamId?: string | null, teamCode?: string | null) => {
    if (teamCode) return teamCode;
    return teams.find((t) => t.id === teamId)?.code || "GLOBAL";
  };

  const roleBadge = (role: UserRole) => {
    if (role === "ADMIN") return "bg-amber-500/20 text-amber-300 border border-amber-500/30";
    if (role === "FINANCE_ADMIN") return "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
    if (role === "SUPPORT_ADMIN") return "bg-sky-500/20 text-sky-300 border border-sky-500/30";
    return dark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-700";
  };

  return (
    <div className={`min-h-screen ${bgPage} transition-colors`}>
      {/* Top Header Bar */}
      <header
        className={`sticky top-0 z-30 border-b ${
          dark ? "bg-[#080d18]/95 border-slate-800/90" : "bg-white/95 border-slate-200"
        } backdrop-blur px-4 sm:px-6 lg:px-8 py-3`}
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 p-[1.5px] shrink-0 shadow-lg shadow-rose-500/20">
              <div className={`w-full h-full rounded-[10px] ${dark ? "bg-[#0d1321]" : "bg-white"} flex items-center justify-center`}>
                <ShieldAlert className="w-5 h-5 text-rose-500" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-base font-black tracking-wide truncate">
                  ZAYRANCLUB{" "}
                  <span className="text-rose-500">SUPER ROOT ADMIN</span>
                </h1>
                <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-400 text-[10px] font-extrabold tracking-wider">
                  MASTER COMMANDER
                </span>
              </div>
              <p className={`text-[11px] ${mutedText} truncate`}>
                Signed in as:{" "}
                <span className="text-amber-400 font-bold">SUPER ROOT</span> (Zero-Knowledge Supervisor) • {rootUser.uid}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={triggerRefresh}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                dark
                  ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800"
                  : "bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200"
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={() => setDark((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                dark
                  ? "bg-slate-900 border-slate-700 text-amber-300 hover:bg-slate-800"
                  : "bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200"
              }`}
              title="Toggle theme"
            >
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{dark ? "Light" : "Dark"}</span>
            </button>
            <button
              onClick={onSignOut}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/15 border border-rose-500/35 text-rose-400 hover:bg-rose-500/25 flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5">
        {/* 4 Master KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className={`${cardCls} rounded-2xl p-4 sm:p-5 space-y-2`}>
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold tracking-wider uppercase ${mutedText}`}>
                SUB-ADMINS / BRANCHES
              </span>
              <Layers className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black tabular-nums">{teams.length}</div>
            <div className={`text-[11px] ${mutedText}`}>Parallel Isolated Branches</div>
          </div>

          <div className={`${cardCls} rounded-2xl p-4 sm:p-5 space-y-2`}>
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold tracking-wider uppercase ${mutedText}`}>
                GLOBAL MEMBERS
              </span>
              <Users className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black tabular-nums">{allPlayers.length}</div>
            <div className="text-[11px] text-sky-400 font-semibold">
              {activePlayers} Active Accounts
            </div>
          </div>

          <div className={`${cardCls} rounded-2xl p-4 sm:p-5 space-y-2`}>
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold tracking-wider uppercase ${mutedText}`}>
                TOTAL APPROVED DEPOSITS
              </span>
              <Wallet className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 tabular-nums">
              ₹{approvedDepositsTotal.toLocaleString("en-IN")}
            </div>
            <div className={`text-[11px] ${mutedText}`}>Across all branches</div>
          </div>

          <div className={`${cardCls} rounded-2xl p-4 sm:p-5 space-y-2`}>
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold tracking-wider uppercase ${mutedText}`}>
                TOTAL PAYOUTS &amp; RESERVE
              </span>
              <TrendingUp className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-rose-400 tabular-nums">
              ₹{completedWithdrawalsTotal.toLocaleString("en-IN")}
            </div>
            <div className="text-[11px] text-amber-400 font-semibold">
              Pending Reserve: ₹{totalReservePending.toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        {/* 7 Seoralink-Style Pill Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition ${
                  active
                    ? "bg-rose-500/20 border border-rose-500/70 text-rose-300 shadow-[0_0_16px_rgba(244,63,94,0.22)]"
                    : dark
                    ? "bg-transparent border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white"
                    : "bg-transparent border border-transparent text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    active ? "text-rose-400" : t.id === "usdt" ? "text-sky-400" : t.id === "logs" ? "text-rose-400/80" : mutedText
                  }`}
                />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Parallel Sub-Admin Branches */}
        {tab === "branches" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold">
                  Parallel Sub-Admin Branches{" "}
                  <span className="text-rose-400 text-xs font-bold">
                    ({teams.filter((t) => t.isActive).length} Active Branches)
                  </span>
                </h2>
                <p className={`text-xs ${mutedText}`}>
                  Each admin is 100% isolated with their own Support &amp; Finance sub-admins and members.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${mutedText}`} />
                  <input
                    value={branchSearch}
                    onChange={(e) => setBranchSearch(e.target.value)}
                    placeholder="Search admin..."
                    className={`pl-8 pr-3 py-2 rounded-xl text-xs w-48 sm:w-56 outline-none ${inputCls}`}
                  />
                </div>
                <button
                  onClick={() => {
                    setCreateBranchErr("");
                    setShowCreateBranch(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-rose-600/20"
                >
                  <Plus className="w-4 h-4" /> Create New Admin
                </button>
              </div>
            </div>

            <div className={`${cardCls} rounded-2xl overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className={`border-b ${dark ? "border-slate-800 bg-[#080d18]" : "border-slate-200 bg-slate-50"} text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                      <th className="py-3 px-4">Admin Name &amp; ID</th>
                      <th className="py-3 px-4">Contact &amp; Sub-Admins</th>
                      <th className="py-3 px-4">Branch Size</th>
                      <th className="py-3 px-4">Branch Volume</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Master Powers</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${dark ? "divide-slate-800/80" : "divide-slate-100"}`}>
                    {branchSummaries.map((b, idx) => (
                      <tr key={b.team.id} className={dark ? "hover:bg-slate-900/50" : "hover:bg-slate-50"}>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono font-black text-xs flex items-center justify-center shrink-0">
                              {String(idx + 1).padStart(2, "0")}
                            </div>
                            <div>
                              <div className="font-extrabold text-sm">{b.team.name}</div>
                              <div className="flex items-center gap-2 text-[11px] font-mono">
                                <span className={mutedText}>{b.team.code}</span>
                                <button
                                  onClick={() => {
                                    setEditBranchModal(b.team);
                                    setEditBranchName(b.team.name);
                                  }}
                                  className="text-rose-400 hover:underline font-sans font-semibold"
                                >
                                  Edit Profile
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 space-y-1">
                          <div className="font-medium">{b.owner?.email || "—"}</div>
                          <div className={`text-[11px] ${mutedText}`}>
                            {b.owner?.phone || "No phone"}
                          </div>
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-mono">
                              FIN: {b.finance?.uid || "—"}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-400 text-[10px] font-mono">
                              SUP: {b.support?.uid || "—"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold">{b.members.length} Members</div>
                          <div className="text-[11px] text-emerald-400">
                            {b.activeMembers} Active • {b.subAdmins.length} Sub-Admins
                          </div>
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">
                          <div className="font-bold text-emerald-400">
                            ₹{b.depApproved.toLocaleString("en-IN")}
                          </div>
                          <div className={`text-[11px] ${mutedText}`}>
                            Payouts: ₹{b.wdrCompleted.toLocaleString("en-IN")}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 ${
                              b.team.isActive
                                ? "bg-emerald-500/15 border border-emerald-500/35 text-emerald-400"
                                : "bg-rose-500/15 border border-rose-500/35 text-rose-400"
                            }`}
                          >
                            {b.team.isActive ? "● ACTIVE" : "● PAUSED"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            <button
                              onClick={() => onEnterBranch(b.team)}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 text-[11px] font-bold flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" /> Enter Portal
                            </button>
                            <button
                              onClick={() => {
                                setInspectedTeamId(b.team.id);
                                setTab("inspector");
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 border border-sky-500/40 text-sky-300 hover:bg-sky-500/30 text-[11px] font-bold flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" /> Inspect
                            </button>
                            <button
                              onClick={() => {
                                setEditBranchModal(b.team);
                                setEditBranchName(b.team.name);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500/30 text-[11px] font-bold flex items-center gap-1"
                            >
                              <Pencil className="w-3 h-3" /> Edit
                            </button>
                            {b.owner && (
                              <button
                                onClick={() => {
                                  setPwModalUser(b.owner);
                                  setPwInput("");
                                  setPwErr("");
                                }}
                                title="Reset Branch Admin Password"
                                className={`p-1.5 rounded-lg border ${
                                  dark ? "border-slate-700 text-slate-300 hover:bg-slate-800" : "border-slate-300 text-slate-700 hover:bg-slate-100"
                                }`}
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => onUpdateTeam(b.team.id, { isActive: !b.team.isActive })}
                              title={b.team.isActive ? "Pause Branch" : "Enable Branch"}
                              className={`p-1.5 rounded-lg border ${
                                b.team.isActive
                                  ? "border-rose-500/40 text-rose-400 hover:bg-rose-500/15"
                                  : "border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/15"
                              }`}
                            >
                              {b.team.isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Branch Inspector */}
        {tab === "inspector" && (
          <div className="space-y-4">
            <div className={`${cardCls} rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-xs font-bold ${mutedText}`}>Select Branch:</span>
                {branchSummaries.map((b) => (
                  <button
                    key={b.team.id}
                    onClick={() => setInspectedTeamId(b.team.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      effectiveInspectedId === b.team.id
                        ? "bg-sky-500 text-white"
                        : dark
                        ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {b.team.name} ({b.members.length})
                  </button>
                ))}
              </div>
              {inspected && (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setStaffErr("");
                      setShowAddStaff(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Sub-Admin / Member
                  </button>
                  <button
                    onClick={() => onEnterBranch(inspected.team)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Enter Branch Portal
                  </button>
                </div>
              )}
            </div>

            {inspected && (
              <>
                {/* 3-Tier Hierarchy Visual Card */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className={`${cardCls} rounded-2xl p-4 space-y-2 border-l-4 border-l-amber-500`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      Branch Admin (Owner)
                    </div>
                    <div className="text-base font-extrabold">{inspected.owner?.displayName || inspected.team.name}</div>
                    <div className={`text-xs font-mono ${mutedText}`}>
                      UID: {inspected.owner?.uid || "—"} • {inspected.owner?.email || "—"}
                    </div>
                    <div className="flex items-center justify-between pt-2 text-xs">
                      <span className={inspected.team.isActive ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                        {inspected.team.isActive ? "Branch Active" : "Branch Paused"}
                      </span>
                      <span className="font-mono text-amber-300">
                        {inspected.members.length} Members
                      </span>
                    </div>
                  </div>

                  <div className={`${cardCls} rounded-2xl p-4 space-y-2 lg:col-span-2`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                      Dedicated Sub-Admins Under {inspected.team.name} ({inspected.subAdmins.length})
                    </div>
                    {inspected.subAdmins.length === 0 ? (
                      <div className={`text-xs ${mutedText}`}>No Finance/Support sub-admins assigned yet.</div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {inspected.subAdmins.map((sa) => (
                          <div key={sa.id} className={`${subCardCls} rounded-xl p-3 flex items-center justify-between gap-2 text-xs`}>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${roleBadge(sa.role)}`}>
                                  {sa.role === "FINANCE_ADMIN" ? "FINANCE" : "SUPPORT"}
                                </span>
                                <span className="font-bold truncate">{sa.displayName}</span>
                              </div>
                              <div className={`text-[11px] font-mono ${mutedText} truncate mt-0.5`}>
                                {sa.uid} • {sa.email || sa.phone || "—"}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => {
                                  setPwModalUser(sa);
                                  setPwInput("");
                                  setPwErr("");
                                }}
                                title="Reset password"
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() =>
                                  onUpdateUser(sa.id, { status: sa.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" })
                                }
                                title="Toggle status"
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                                  sa.status === "ACTIVE"
                                    ? "bg-emerald-500/20 text-emerald-400"
                                    : "bg-rose-500/20 text-rose-400"
                                }`}
                              >
                                {sa.status}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Inner Inspector Sub-tabs */}
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "members", label: `Members (${inspected.members.length})` },
                      { id: "deposits", label: `Deposits (${inspected.deposits.length})` },
                      { id: "withdrawals", label: `Withdrawals (${inspected.withdrawals.length})` },
                      { id: "games", label: `Game History (${inspected.gameHistory.length})` },
                      { id: "logs", label: `Activity Logs (${inspected.auditLogs.length})` },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      onClick={() => setInspectorSub(st.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                        inspectorSub === st.id
                          ? "bg-rose-600 text-white"
                          : dark
                          ? "bg-slate-900 border border-slate-800 text-slate-300"
                          : "bg-white border border-slate-200 text-slate-700"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <div className={`${cardCls} rounded-2xl overflow-hidden`}>
                  {inspectorSub === "members" && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className={`${dark ? "bg-[#080d18]" : "bg-slate-50"} text-[10px] uppercase ${mutedText}`}>
                          <tr>
                            <th className="py-2.5 px-4">UID / Name</th>
                            <th className="py-2.5 px-4">Phone / Email</th>
                            <th className="py-2.5 px-4 text-right">Balance</th>
                            <th className="py-2.5 px-4">Status</th>
                            <th className="py-2.5 px-4 text-right">Quick Action</th>
                          </tr>
                        </thead>
                        <tbody className={`divide-y ${dark ? "divide-slate-800/80" : "divide-slate-100"}`}>
                          {inspected.members.map((m) => (
                            <tr key={m.id}>
                              <td className="py-2.5 px-4 font-bold">
                                {m.displayName} <span className={`font-mono ${mutedText}`}>({m.uid})</span>
                              </td>
                              <td className="py-2.5 px-4">{m.phone || "—"} • {m.email || "—"}</td>
                              <td className="py-2.5 px-4 text-right font-bold text-emerald-400 tabular-nums">
                                ₹{m.balance.toLocaleString("en-IN")}
                              </td>
                              <td className="py-2.5 px-4">{m.status}</td>
                              <td className="py-2.5 px-4 text-right space-x-1">
                                <button
                                  onClick={() => {
                                    setWalletUserId(m.id);
                                    setTab("wallet");
                                  }}
                                  className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold"
                                >
                                  Credit/Debit
                                </button>
                                <button
                                  onClick={() =>
                                    onUpdateUser(m.id, { status: m.status === "ACTIVE" ? "BANNED" : "ACTIVE" })
                                  }
                                  className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 font-bold"
                                >
                                  {m.status === "ACTIVE" ? "Ban" : "Activate"}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {(inspectorSub === "deposits" || inspectorSub === "withdrawals") && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className={`${dark ? "bg-[#080d18]" : "bg-slate-50"} text-[10px] uppercase ${mutedText}`}>
                          <tr>
                            <th className="py-2.5 px-4">ID</th>
                            <th className="py-2.5 px-4">Member</th>
                            <th className="py-2.5 px-4">Network</th>
                            <th className="py-2.5 px-4 text-right">Amount</th>
                            <th className="py-2.5 px-4">Status</th>
                            <th className="py-2.5 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className={`divide-y ${dark ? "divide-slate-800/80" : "divide-slate-100"}`}>
                          {(inspectorSub === "deposits" ? inspected.deposits : inspected.withdrawals).map((r) => (
                            <tr key={r.id}>
                              <td className="py-2.5 px-4 font-mono">{r.id}</td>
                              <td className="py-2.5 px-4">{r.displayName} ({r.uid})</td>
                              <td className="py-2.5 px-4 font-bold">{r.network}</td>
                              <td className="py-2.5 px-4 text-right font-bold tabular-nums">
                                ₹{r.amount.toLocaleString("en-IN")}
                              </td>
                              <td className="py-2.5 px-4">{r.status}</td>
                              <td className="py-2.5 px-4 text-right space-x-1">
                                {r.status === "PENDING" ? (
                                  <>
                                    <button
                                      onClick={() =>
                                        inspectorSub === "deposits" ? onApproveDeposit(r.id) : onApproveWithdrawal(r.id)
                                      }
                                      className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() =>
                                        inspectorSub === "deposits" ? onRejectDeposit(r.id) : onRejectWithdrawal(r.id)
                                      }
                                      className="px-2.5 py-1 rounded bg-rose-600 text-white font-bold"
                                    >
                                      Reject
                                    </button>
                                  </>
                                ) : (
                                  <span className={mutedText}>Done</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {inspectorSub === "games" && (
                    <div className="p-4 space-y-2 text-xs">
                      {inspected.gameHistory.length === 0 ? (
                        <div className={mutedText}>No game history recorded for this branch.</div>
                      ) : (
                        inspected.gameHistory.map((h) => (
                          <div key={h.id} className={`${subCardCls} rounded-xl p-3 flex justify-between gap-2`}>
                            <div>
                              <span className="font-bold">{h.gameName}</span> • {h.displayName} ({h.uid}) • {h.choice}
                            </div>
                            <div className={h.isWin ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                              {h.isWin ? `+₹${h.payout}` : `-₹${h.wager}`}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {inspectorSub === "logs" && (
                    <div className="p-4 space-y-2 text-xs">
                      {inspected.auditLogs.length === 0 ? (
                        <div className={mutedText}>No audit logs recorded for this branch.</div>
                      ) : (
                        inspected.auditLogs.map((l) => (
                          <div key={l.id} className={`${subCardCls} rounded-xl p-3 flex justify-between gap-2`}>
                            <div>
                              <span className="font-mono font-bold text-amber-400 mr-2">{l.action}</span>
                              <span>{l.details}</span>
                            </div>
                            <div className={`${mutedText} shrink-0`}>{l.adminName}</div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: Universal Member Search */}
        {tab === "search" && (
          <div className="space-y-4">
            <div className={`${cardCls} rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5`}>
              <div className="lg:col-span-5 relative">
                <Search className={`w-4 h-4 absolute left-3 top-2.5 ${mutedText}`} />
                <input
                  value={memberQuery}
                  onChange={(e) => setMemberQuery(e.target.value)}
                  placeholder="Universal search: UID, Name, Phone, Email, Branch..."
                  className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs outline-none ${inputCls}`}
                />
              </div>
              <select
                value={memberBranchFilter}
                onChange={(e) => setMemberBranchFilter(e.target.value)}
                className={`lg:col-span-3 px-3 py-2 rounded-xl text-xs font-semibold ${inputCls}`}
              >
                <option value="ALL">All Branches</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.code})
                  </option>
                ))}
              </select>
              <select
                value={memberRoleFilter}
                onChange={(e) => setMemberRoleFilter(e.target.value)}
                className={`lg:col-span-2 px-3 py-2 rounded-xl text-xs font-semibold ${inputCls}`}
              >
                <option value="ALL">All Roles</option>
                <option value="PLAYER">Members</option>
                <option value="ADMIN">Branch Admins</option>
                <option value="FINANCE_ADMIN">Finance Sub-Admins</option>
                <option value="SUPPORT_ADMIN">Support Sub-Admins</option>
              </select>
              <select
                value={memberStatusFilter}
                onChange={(e) => setMemberStatusFilter(e.target.value as "ALL" | UserStatus)}
                className={`lg:col-span-2 px-3 py-2 rounded-xl text-xs font-semibold ${inputCls}`}
              >
                <option value="ALL">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="BANNED">Banned</option>
              </select>
            </div>

            <div className={`${cardCls} rounded-2xl overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`${dark ? "bg-[#080d18]" : "bg-slate-50"} text-[10px] uppercase ${mutedText}`}>
                    <tr>
                      <th className="py-3 px-4">Account &amp; UID</th>
                      <th className="py-3 px-4">Branch</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4 text-right">Balance / Locked</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Master Controls</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${dark ? "divide-slate-800/80" : "divide-slate-100"}`}>
                    {filteredGlobalUsers.map((u) => (
                      <tr key={u.id} className={dark ? "hover:bg-slate-900/50" : "hover:bg-slate-50"}>
                        <td className="py-3 px-4">
                          <div className="font-bold">{u.displayName}</div>
                          <div className={`text-[11px] font-mono ${mutedText}`}>{u.uid} • {u.vipTier}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-amber-400">
                          {getTeamCode(u.teamId, u.teamCode)}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${roleBadge(u.role)}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div>{u.phone || "—"}</div>
                          <div className={`text-[11px] ${mutedText}`}>{u.email || "—"}</div>
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums">
                          <div className="font-bold text-emerald-400">₹{u.balance.toLocaleString("en-IN")}</div>
                          {u.locked > 0 && (
                            <div className="text-[10px] text-amber-400">Locked: ₹{u.locked.toLocaleString("en-IN")}</div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              u.status === "ACTIVE"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : u.status === "SUSPENDED"
                                ? "bg-amber-500/20 text-amber-400"
                                : "bg-rose-500/20 text-rose-400"
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => {
                                setWalletUserId(u.id);
                                setTab("wallet");
                              }}
                              className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold text-[10px]"
                            >
                              Wallet
                            </button>
                            <button
                              onClick={() => {
                                setPwModalUser(u);
                                setPwInput("");
                                setPwErr("");
                              }}
                              className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold text-[10px]"
                            >
                              PW
                            </button>
                            <button
                              onClick={() =>
                                onUpdateUser(u.id, {
                                  status: u.status === "ACTIVE" ? "SUSPENDED" : u.status === "SUSPENDED" ? "BANNED" : "ACTIVE",
                                })
                              }
                              className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-300 font-bold text-[10px]"
                            >
                              {u.status === "ACTIVE" ? "Suspend" : u.status === "SUSPENDED" ? "Ban" : "Restore"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Global System Config */}
        {tab === "config" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "platform", label: "Platform, Limits & Popup" },
                  { id: "games", label: "Games Catalog & RTP" },
                  { id: "promotions", label: "Promotions & Gift Codes" },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  onClick={() => setConfigSub(c.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold ${
                    configSub === c.id
                      ? "bg-rose-600 text-white"
                      : dark
                      ? "bg-slate-900 border border-slate-800 text-slate-300"
                      : "bg-white border border-slate-200 text-slate-700"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="bg-[#f4f6fb] text-slate-900 rounded-2xl p-4 sm:p-5">
              {configSub === "platform" && (
                <AdminSettingsSection
                  platform={store.platform}
                  popup={store.popup}
                  onSaveSettings={onSaveSettings}
                  onResetDemoData={onResetDemoData}
                />
              )}
              {configSub === "games" && (
                <AdminGamesSection
                  store={store}
                  onUpdateGame={onUpdateGame}
                  onCreateGame={onCreateGame}
                />
              )}
              {configSub === "promotions" && (
                <AdminPromotionsSection
                  promotions={store.promotions}
                  onSavePromotions={onSavePromotions}
                />
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Manual Balance Credit / Debit */}
        {tab === "wallet" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className={`lg:col-span-6 ${cardCls} rounded-2xl p-5 space-y-4 text-xs`}>
              <div>
                <h2 className="text-base font-extrabold flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                  Manual Balance Credit / Debit
                </h2>
                <p className={mutedText}>
                  Directly adjust any member, sub-admin, or branch admin wallet across all branches.
                </p>
              </div>

              <div>
                <label className={`block font-bold mb-1 ${mutedText}`}>Search Account</label>
                <input
                  value={walletSearch}
                  onChange={(e) => setWalletSearch(e.target.value)}
                  placeholder="Type UID, name, phone, or email..."
                  className={`w-full px-3 py-2.5 rounded-xl outline-none ${inputCls}`}
                />
              </div>

              <div>
                <label className={`block font-bold mb-1 ${mutedText}`}>Target Account</label>
                <select
                  value={selectedWalletUser?.id || ""}
                  onChange={(e) => setWalletUserId(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl font-semibold outline-none ${inputCls}`}
                >
                  {walletCandidates.map((u) => (
                    <option key={u.id} value={u.id}>
                      [{getTeamCode(u.teamId, u.teamCode)}] {u.displayName} ({u.uid}) — {u.role} — ₹{u.balance.toLocaleString("en-IN")}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setWalletDir("CREDIT");
                    setWalletErr("");
                  }}
                  className={`py-2.5 rounded-xl font-extrabold ${
                    walletDir === "CREDIT"
                      ? "bg-emerald-600 text-white"
                      : dark
                      ? "bg-slate-800 text-slate-300"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  + CREDIT
                </button>
                <button
                  onClick={() => {
                    setWalletDir("DEBIT");
                    setWalletErr("");
                  }}
                  className={`py-2.5 rounded-xl font-extrabold ${
                    walletDir === "DEBIT"
                      ? "bg-rose-600 text-white"
                      : dark
                      ? "bg-slate-800 text-slate-300"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  - DEBIT
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block font-bold mb-1 ${mutedText}`}>Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={walletAmount}
                    onChange={(e) => setWalletAmount(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-xl font-bold outline-none ${inputCls}`}
                  />
                </div>
                <div>
                  <label className={`block font-bold mb-1 ${mutedText}`}>Audit Reason</label>
                  <input
                    value={walletReason}
                    onChange={(e) => setWalletReason(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-xl outline-none ${inputCls}`}
                  />
                </div>
              </div>

              {selectedWalletUser && (
                <div className={`${subCardCls} rounded-xl p-3 flex items-center justify-between`}>
                  <div>
                    <div className={mutedText}>Current → Projected Balance</div>
                    <div className="font-bold text-sm mt-0.5 tabular-nums">
                      ₹{selectedWalletUser.balance.toLocaleString("en-IN")} →{" "}
                      <span className={walletDir === "CREDIT" ? "text-emerald-400" : "text-rose-400"}>
                        ₹
                        {(
                          walletDir === "CREDIT"
                            ? selectedWalletUser.balance + (Number(walletAmount) || 0)
                            : selectedWalletUser.balance - (Number(walletAmount) || 0)
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-amber-400">
                    {getTeamCode(selectedWalletUser.teamId, selectedWalletUser.teamCode)}
                  </span>
                </div>
              )}

              {walletErr && (
                <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 font-semibold">
                  {walletErr}
                </div>
              )}

              <button
                onClick={async () => {
                  setWalletErr("");
                  if (!selectedWalletUser) {
                    setWalletErr("Select a target account.");
                    return;
                  }
                  const amt = Number(walletAmount);
                  if (!Number.isFinite(amt) || amt <= 0) {
                    setWalletErr("Enter a valid positive amount.");
                    return;
                  }
                  if (walletDir === "DEBIT" && selectedWalletUser.balance < amt) {
                    setWalletErr("Debit exceeds current account balance.");
                    return;
                  }
                  await onAdjustWallet(selectedWalletUser.id, walletDir, amt, walletReason);
                }}
                className={`w-full py-3 rounded-xl font-extrabold text-sm text-white ${
                  walletDir === "CREDIT" ? "bg-emerald-600 hover:bg-emerald-500" : "bg-rose-600 hover:bg-rose-500"
                }`}
              >
                Execute {walletDir} of ₹{Number(walletAmount || 0).toLocaleString("en-IN")}
              </button>
            </div>

            <div className={`lg:col-span-6 ${cardCls} rounded-2xl p-5 space-y-3 text-xs`}>
              <h3 className="text-sm font-extrabold">Recent Balance Adjustments</h3>
              <div className="space-y-2 max-h-[420px] overflow-y-auto">
                {store.auditLogs
                  .filter((l) => l.action.startsWith("WALLET_"))
                  .slice(0, 20)
                  .map((l) => (
                    <div key={l.id} className={`${subCardCls} rounded-xl p-3 space-y-1`}>
                      <div className="flex items-center justify-between">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                            l.action === "WALLET_CREDIT"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-rose-500/20 text-rose-400"
                          }`}
                        >
                          {l.action}
                        </span>
                        <span className={mutedText}>
                          {new Date(l.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div>{l.details}</div>
                      <div className={`text-[10px] ${mutedText}`}>
                        Target: {l.targetId} • By {l.adminName}
                      </div>
                    </div>
                  ))}
                {store.auditLogs.filter((l) => l.action.startsWith("WALLET_")).length === 0 && (
                  <div className={`py-8 text-center ${mutedText}`}>No wallet adjustments yet.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: Surveillance & Activity Logs */}
        {tab === "logs" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setLogSub("logs")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                  logSub === "logs" ? "bg-rose-600 text-white" : dark ? "bg-slate-900 border border-slate-800 text-slate-300" : "bg-white border border-slate-200"
                }`}
              >
                Surveillance Feed ({store.auditLogs.length})
              </button>
              <button
                onClick={() => setLogSub("tickets")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                  logSub === "tickets" ? "bg-rose-600 text-white" : dark ? "bg-slate-900 border border-slate-800 text-slate-300" : "bg-white border border-slate-200"
                }`}
              >
                Support Tickets ({store.tickets.length})
              </button>
              <button
                onClick={() => setLogSub("broadcast")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                  logSub === "broadcast" ? "bg-rose-600 text-white" : dark ? "bg-slate-900 border border-slate-800 text-slate-300" : "bg-white border border-slate-200"
                }`}
              >
                Global Broadcast
              </button>
            </div>

            {logSub === "logs" && (
              <div className={`${cardCls} rounded-2xl p-4 space-y-3 text-xs`}>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    placeholder="Filter logs by admin, UID, action, detail..."
                    className={`flex-1 min-w-[200px] px-3 py-2 rounded-xl outline-none ${inputCls}`}
                  />
                  <select
                    value={logActionFilter}
                    onChange={(e) => setLogActionFilter(e.target.value)}
                    className={`px-3 py-2 rounded-xl font-semibold ${inputCls}`}
                  >
                    <option value="ALL">All Actions</option>
                    <option value="TEAM_">Branch Events</option>
                    <option value="USER_">User Events</option>
                    <option value="WALLET_">Wallet Adjustments</option>
                    <option value="DEPOSIT_">Deposits</option>
                    <option value="WITHDRAWAL_">Withdrawals</option>
                    <option value="SETTINGS_">Settings</option>
                    <option value="BRANCH_CONTROLS">Branch Controls</option>
                  </select>
                </div>
                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                  {filteredLogs.map((l) => (
                    <div key={l.id} className={`${subCardCls} rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2`}>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono text-[10px] font-bold">
                            {l.action}
                          </span>
                          <span className="font-mono text-amber-400">Target: {l.targetId}</span>
                        </div>
                        <div className="mt-1">{l.details}</div>
                      </div>
                      <div className={`sm:text-right shrink-0 ${mutedText}`}>
                        <div className="font-bold">
                          {l.adminName} ({l.adminRole})
                        </div>
                        <div>{new Date(l.createdAt).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {logSub === "tickets" && (
              <div className="space-y-3">
                {store.tickets.map((t) => (
                  <div key={t.id} className={`${cardCls} rounded-2xl p-4 space-y-2 text-xs`}>
                    <div className="flex justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-sm">{t.subject}</div>
                        <div className={mutedText}>{t.displayName} ({t.uid})</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold h-fit ${t.status === "RESOLVED" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}`}>
                        {t.status}
                      </span>
                    </div>
                    <p className={mutedText}>{t.message}</p>
                    {t.reply ? (
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                        Reply: {t.reply}
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          value={ticketReplyDraft[t.id] || ""}
                          onChange={(e) => setTicketReplyDraft({ ...ticketReplyDraft, [t.id]: e.target.value })}
                          placeholder="Write reply..."
                          className={`flex-1 px-3 py-2 rounded-xl outline-none ${inputCls}`}
                        />
                        <button
                          onClick={() => {
                            const r = (ticketReplyDraft[t.id] || "").trim();
                            if (r) onReplyTicket(t.id, r);
                          }}
                          className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                        >
                          Resolve
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {logSub === "broadcast" && (
              <div className={`${cardCls} rounded-2xl p-5 space-y-3 max-w-xl text-xs`}>
                <h3 className="text-sm font-extrabold">Global Platform Broadcast</h3>
                <input
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="Title"
                  className={`w-full px-3 py-2.5 rounded-xl outline-none ${inputCls}`}
                />
                <textarea
                  rows={3}
                  value={broadcastMsg}
                  onChange={(e) => setBroadcastMsg(e.target.value)}
                  placeholder="Announcement message to ALL branches and members..."
                  className={`w-full px-3 py-2.5 rounded-xl outline-none ${inputCls}`}
                />
                <button
                  onClick={() => {
                    if (broadcastTitle.trim() && broadcastMsg.trim()) {
                      onBroadcast(broadcastTitle.trim(), broadcastMsg.trim());
                      setBroadcastMsg("");
                    }
                  }}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Broadcast to All Branches
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 7: USDT BEP-20 Deposits & Branch Control */}
        {tab === "usdt" && (
          <div className="space-y-4">
            {/* Branch Deposit/Withdrawal Kill Switches */}
            <div className={`${cardCls} rounded-2xl p-4 sm:p-5 space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold flex items-center gap-2">
                    <Zap className="w-4 h-4 text-sky-400" />
                    USDT BEP-20 / TRC-20 Treasury &amp; Branch Controls
                  </h2>
                  <p className={`text-xs ${mutedText}`}>
                    Enable or pause deposits &amp; withdrawals independently per branch.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                  <span className={`${subCardCls} px-3 py-1.5 rounded-xl`}>
                    BEP-20: <strong className="text-sky-400">{store.platform.bep20TreasuryAddress}</strong>
                  </span>
                  <span className={`${subCardCls} px-3 py-1.5 rounded-xl`}>
                    TRC-20: <strong className="text-emerald-400">{store.platform.trc20TreasuryAddress}</strong>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {branchSummaries.map((b) => (
                  <div key={b.team.id} className={`${subCardCls} rounded-xl p-3.5 space-y-2.5`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-extrabold">{b.team.name}</div>
                        <div className={`text-[10px] font-mono ${mutedText}`}>{b.team.code}</div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${b.team.isActive ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}`}>
                        {b.team.isActive ? "ONLINE" : "PAUSED"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() =>
                          onUpdateTeam(b.team.id, { depositsEnabled: !b.controls.depositsEnabled })
                        }
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border ${
                          b.controls.depositsEnabled
                            ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                            : "bg-rose-500/15 border-rose-500/40 text-rose-400"
                        }`}
                      >
                        Deposits: {b.controls.depositsEnabled ? "ON" : "OFF"}
                      </button>
                      <button
                        onClick={() =>
                          onUpdateTeam(b.team.id, { withdrawalsEnabled: !b.controls.withdrawalsEnabled })
                        }
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border ${
                          b.controls.withdrawalsEnabled
                            ? "bg-sky-500/15 border-sky-500/40 text-sky-400"
                            : "bg-rose-500/15 border-rose-500/40 text-rose-400"
                        }`}
                      >
                        Withdraws: {b.controls.withdrawalsEnabled ? "ON" : "OFF"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Deposits / Withdrawals Queue */}
            <div className={`${cardCls} rounded-2xl p-4 space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setUsdtMode("deposits")}
                    className={`px-3.5 py-1.5 rounded-xl font-bold ${usdtMode === "deposits" ? "bg-emerald-600 text-white" : dark ? "bg-slate-800 text-slate-300" : "bg-slate-100"}`}
                  >
                    Deposits ({store.deposits.length})
                  </button>
                  <button
                    onClick={() => setUsdtMode("withdrawals")}
                    className={`px-3.5 py-1.5 rounded-xl font-bold ${usdtMode === "withdrawals" ? "bg-rose-600 text-white" : dark ? "bg-slate-800 text-slate-300" : "bg-slate-100"}`}
                  >
                    Withdrawals ({store.withdrawals.length})
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <select
                    value={usdtNetwork}
                    onChange={(e) => setUsdtNetwork(e.target.value as "ALL" | UsdtNetwork)}
                    className={`px-3 py-1.5 rounded-xl font-semibold ${inputCls}`}
                  >
                    <option value="ALL">All Networks</option>
                    <option value="BEP20">BEP-20 (BSC)</option>
                    <option value="TRC20">TRC-20 (TRON)</option>
                  </select>
                  <select
                    value={usdtBranch}
                    onChange={(e) => setUsdtBranch(e.target.value)}
                    className={`px-3 py-1.5 rounded-xl font-semibold ${inputCls}`}
                  >
                    <option value="ALL">All Branches</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={usdtStatus}
                    onChange={(e) => setUsdtStatus(e.target.value as "ALL" | RequestStatus)}
                    className={`px-3 py-1.5 rounded-xl font-semibold ${inputCls}`}
                  >
                    <option value="ALL">All Status</option>
                    <option value="PENDING">PENDING</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`${dark ? "bg-[#080d18]" : "bg-slate-50"} text-[10px] uppercase ${mutedText}`}>
                    <tr>
                      <th className="py-2.5 px-3">ID &amp; Branch</th>
                      <th className="py-2.5 px-3">Member</th>
                      <th className="py-2.5 px-3">Network &amp; Address</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${dark ? "divide-slate-800/80" : "divide-slate-100"}`}>
                    {filteredUsdtRows.map((row) => {
                      const usr = store.users.find((u) => u.id === row.userId || u.uid === row.uid);
                      const addr = "depositAddress" in row ? row.depositAddress : row.targetAddress;
                      return (
                        <tr key={row.id}>
                          <td className="py-2.5 px-3">
                            <div className="font-mono font-bold">{row.id}</div>
                            <div className="text-[10px] text-amber-400 font-mono">
                              {getTeamCode(usr?.teamId, usr?.teamCode)}
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold">{row.displayName}</div>
                            <div className={`text-[11px] ${mutedText}`}>{row.uid}</div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-bold">
                              {row.network}
                            </span>
                            <div className={`text-[10px] font-mono ${mutedText} max-w-[180px] truncate mt-0.5`}>
                              {addr}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-extrabold tabular-nums">
                            ₹{row.amount.toLocaleString("en-IN")}
                          </td>
                          <td className="py-2.5 px-3 font-bold">{row.status}</td>
                          <td className="py-2.5 px-3 text-right space-x-1.5">
                            {row.status === "PENDING" ? (
                              <>
                                <button
                                  onClick={() => {
                                    setTxModal({
                                      kind: usdtMode === "deposits" ? "dep" : "wdr",
                                      id: row.id,
                                      action: "APPROVE",
                                      uid: row.uid,
                                      amount: row.amount,
                                      network: row.network,
                                    });
                                    setTxHashInput(
                                      row.txHash || `0xSANDBOX_${usdtMode === "deposits" ? "DEP" : "WDR"}_${Math.random().toString(16).slice(2, 10).toUpperCase()}`
                                    );
                                    setTxNotesInput("Approved by Super Root Admin");
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => {
                                    setTxModal({
                                      kind: usdtMode === "deposits" ? "dep" : "wdr",
                                      id: row.id,
                                      action: "REJECT",
                                      uid: row.uid,
                                      amount: row.amount,
                                      network: row.network,
                                    });
                                    setTxNotesInput("Rejected by Super Root Admin");
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <span className={mutedText}>Processed</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modal: Create New Admin Branch */}
      {showCreateBranch && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateBranchSubmit}
            className={`${cardCls} w-full max-w-md rounded-2xl p-5 space-y-3 text-xs`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Create New Isolated Admin Branch</h3>
              <button type="button" onClick={() => setShowCreateBranch(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className={mutedText}>
              Automatically provisions Branch Admin + dedicated Finance Sub-Admin + Support Sub-Admin.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold mb-1">Branch Code (ID)</label>
                <input
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="e.g. ROHAN"
                  className={`w-full px-3 py-2 rounded-xl font-mono uppercase ${inputCls}`}
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Display Name</label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Rohan Branch"
                  className={`w-full px-3 py-2 rounded-xl ${inputCls}`}
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold mb-1">Branch Admin Password</label>
              <input required minLength={6} value={newAdmPw} onChange={(e) => setNewAdmPw(e.target.value)} className={`w-full px-3 py-2 rounded-xl ${inputCls}`} />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold mb-1">Finance Sub-Admin PW</label>
                <input required minLength={6} value={newFinPw} onChange={(e) => setNewFinPw(e.target.value)} className={`w-full px-3 py-2 rounded-xl ${inputCls}`} />
              </div>
              <div>
                <label className="block font-semibold mb-1">Support Sub-Admin PW</label>
                <input required minLength={6} value={newSupPw} onChange={(e) => setNewSupPw(e.target.value)} className={`w-full px-3 py-2 rounded-xl ${inputCls}`} />
              </div>
            </div>
            {createBranchErr && <div className="text-rose-400 font-semibold">{createBranchErr}</div>}
            <button type="submit" className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold">
              Provision Branch Admin &amp; Sub-Admins
            </button>
          </form>
        </div>
      )}

      {/* Modal: Edit Branch Profile */}
      {editBranchModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className={`${cardCls} w-full max-w-sm rounded-2xl p-5 space-y-3 text-xs`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Edit Branch ({editBranchModal.code})</h3>
              <button onClick={() => setEditBranchModal(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block font-semibold mb-1">Branch Name</label>
              <input value={editBranchName} onChange={(e) => setEditBranchName(e.target.value)} className={`w-full px-3 py-2 rounded-xl ${inputCls}`} />
            </div>
            <button
              onClick={async () => {
                await onUpdateTeam(editBranchModal.id, { name: editBranchName.trim() || editBranchModal.name });
                setEditBranchModal(null);
              }}
              className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-extrabold"
            >
              Save Branch Profile
            </button>
          </div>
        </div>
      )}

      {/* Modal: Reset Password */}
      {pwModalUser && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className={`${cardCls} w-full max-w-sm rounded-2xl p-5 space-y-3 text-xs`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Reset Password: {pwModalUser.uid}</h3>
              <button onClick={() => setPwModalUser(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              value={pwInput}
              onChange={(e) => setPwInput(e.target.value)}
              placeholder="New password (min 6 chars)"
              className={`w-full px-3 py-2 rounded-xl ${inputCls}`}
            />
            {pwErr && <div className="text-rose-400 font-semibold">{pwErr}</div>}
            <button
              onClick={async () => {
                if (pwInput.trim().length < 6) {
                  setPwErr("Password must be at least 6 characters.");
                  return;
                }
                await onResetPassword(pwModalUser.id, pwInput.trim());
                setPwModalUser(null);
              }}
              className="w-full py-2.5 rounded-xl bg-rose-600 text-white font-extrabold"
            >
              Update Password
            </button>
          </div>
        </div>
      )}

      {/* Modal: Add Sub-Admin / Member to Branch */}
      {showAddStaff && inspected && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={handleAddStaffSubmit} className={`${cardCls} w-full max-w-md rounded-2xl p-5 space-y-3 text-xs`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Add Account to {inspected.team.name}</h3>
              <button type="button" onClick={() => setShowAddStaff(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block font-semibold mb-1">Hierarchy Role</label>
              <select value={staffRole} onChange={(e) => setStaffRole(e.target.value as UserRole)} className={`w-full px-3 py-2 rounded-xl font-semibold ${inputCls}`}>
                <option value="FINANCE_ADMIN">Finance Sub-Admin</option>
                <option value="SUPPORT_ADMIN">Support Sub-Admin</option>
                <option value="PLAYER">Branch Member (Player)</option>
              </select>
            </div>
            <input required value={staffName} onChange={(e) => setStaffName(e.target.value)} placeholder="Display Name" className={`w-full px-3 py-2 rounded-xl ${inputCls}`} />
            <div className="grid grid-cols-2 gap-2">
              <input value={staffPhone} onChange={(e) => setStaffPhone(e.target.value)} placeholder="Phone" className={`w-full px-3 py-2 rounded-xl ${inputCls}`} />
              <input value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} placeholder="Email" className={`w-full px-3 py-2 rounded-xl ${inputCls}`} />
            </div>
            <input required minLength={6} value={staffPw} onChange={(e) => setStaffPw(e.target.value)} placeholder="Password" className={`w-full px-3 py-2 rounded-xl ${inputCls}`} />
            {staffErr && <div className="text-rose-400 font-semibold">{staffErr}</div>}
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold">
              Create Under {inspected.team.name}
            </button>
          </form>
        </div>
      )}

      {/* Modal: Approve / Reject Deposit or Withdrawal */}
      {txModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className={`${cardCls} w-full max-w-sm rounded-2xl p-5 space-y-3 text-xs`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">
                {txModal.action === "APPROVE" ? "Approve" : "Reject"} {txModal.kind === "dep" ? "Deposit" : "Withdrawal"} ({txModal.network})
              </h3>
              <button onClick={() => setTxModal(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className={`${subCardCls} rounded-xl p-3`}>
              {txModal.uid} • <strong>₹{txModal.amount.toLocaleString("en-IN")}</strong>
            </div>
            {txModal.action === "APPROVE" && (
              <input value={txHashInput} onChange={(e) => setTxHashInput(e.target.value)} placeholder="TxHash" className={`w-full px-3 py-2 rounded-xl font-mono ${inputCls}`} />
            )}
            <textarea rows={2} value={txNotesInput} onChange={(e) => setTxNotesInput(e.target.value)} placeholder="Admin note" className={`w-full px-3 py-2 rounded-xl ${inputCls}`} />
            <button
              onClick={async () => {
                if (txModal.kind === "dep") {
                  if (txModal.action === "APPROVE") await onApproveDeposit(txModal.id, txHashInput, txNotesInput);
                  else await onRejectDeposit(txModal.id, txNotesInput);
                } else {
                  if (txModal.action === "APPROVE") await onApproveWithdrawal(txModal.id, txHashInput, txNotesInput);
                  else await onRejectWithdrawal(txModal.id, txNotesInput);
                }
                setTxModal(null);
              }}
              className={`w-full py-2.5 rounded-xl text-white font-extrabold ${txModal.action === "APPROVE" ? "bg-emerald-600" : "bg-rose-600"}`}
            >
              Confirm {txModal.action}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
