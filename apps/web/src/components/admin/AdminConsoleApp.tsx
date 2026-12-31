"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  LayoutDashboard,
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  Gamepad2,
  Gift,
  Settings,
  ScrollText,
  Menu,
  X,
  LogOut,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  Building2,
} from "lucide-react";
import {
  AdminTeam,
  INITIAL_TEAMS,
  ManagedGame,
  PlatformConfig,
  PopupConfig,
  PromotionsConfig,
  UsdtNetwork,
  UserRole,
  ZayranStoreState,
  ZayranUser,
  apiFetch,
  appendAuditLog,
  getScopedStoreForUser,
  getSessionUser,
  isAdminRole,
  isRootAdminRole,
  loadZayranStore,
  resetZayranStore,
  saveZayranStore,
  setSessionUser,
  syncAdminStoreFromApi,
} from "@/lib/zayran-store";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { AdminDashboardSection } from "@/components/admin/AdminDashboardSection";
import { AdminUsersSection } from "@/components/admin/AdminUsersSection";
import { AdminFinanceSection } from "@/components/admin/AdminFinanceSection";
import { AdminGamesSection } from "@/components/admin/AdminGamesSection";
import { AdminPromotionsSection } from "@/components/admin/AdminPromotionsSection";
import { AdminAgencyHubSection } from "@/components/admin/AdminAgencyHubSection";
import { AdminSettingsSection } from "@/components/admin/AdminSettingsSection";
import { AdminLogsSupportSection } from "@/components/admin/AdminLogsSupportSection";
import { AdminTeamsSection } from "@/components/admin/AdminTeamsSection";
import { SuperRootCommandCenter } from "@/components/admin/SuperRootCommandCenter";
import { PORTAL_PATHS } from "@/lib/portal-paths";

type AdminTab =
  | "dashboard"
  | "teams"
  | "users"
  | "deposits"
  | "withdrawals"
  | "games"
  | "promotions"
  | "agency-hub"
  | "settings"
  | "logs";

export function AdminConsoleApp({ mode = "ADMIN" }: { mode?: "SUPER_ROOT" | "ADMIN" }) {
  const [hydrated, setHydrated] = useState(false);
  const [adminUser, setAdminUser] = useState<ZayranUser | null>(null);
  const [store, setStore] = useState<ZayranStoreState | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [enteredBranch, setEnteredBranch] = useState<AdminTeam | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [toast, setToast] = useState<string>("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  useEffect(() => {
    const syncAll = () => {
      setStore(loadZayranStore());
      const user = getSessionUser();
      setAdminUser(user && isAdminRole(user.role) ? user : null);
    };
    syncAll();
    setHydrated(true);

    try {
      const raw = localStorage.getItem("zayran_user");
      const parsed = raw ? JSON.parse(raw) : null;
      const token = parsed?.accessToken as string | undefined;
      if (token) {
        syncAdminStoreFromApi(token, isRootAdminRole(parsed?.role)).then((synced) => {
          if (synced) setStore(synced);
        });
      }
    } catch {
      // ignore
    }

    window.addEventListener("zayran-store-change", syncAll);
    window.addEventListener("zayran-auth-change", syncAll);
    return () => {
      window.removeEventListener("zayran-store-change", syncAll);
      window.removeEventListener("zayran-auth-change", syncAll);
    };
  }, []);

  if (!hydrated || !store) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-sm font-semibold">
        Loading ZayranClub Admin Console...
      </div>
    );
  }

  if (!adminUser) {
    notFound();
  }

  if (mode === "SUPER_ROOT" && !isRootAdminRole(adminUser.role)) {
    notFound();
  }

  if (mode === "ADMIN" && isRootAdminRole(adminUser.role)) {
    // Allow root to remain strictly inside Super Root portal unless explicitly authorized
    notFound();
  }

  const isRoot = isRootAdminRole(adminUser.role);
  const effectiveActor: ZayranUser = enteredBranch
    ? {
        ...adminUser,
        role: "ADMIN",
        teamId: enteredBranch.id,
        teamCode: enteredBranch.code,
        teamName: enteredBranch.name,
      }
    : adminUser;
  const canManageTeams = isRoot && !enteredBranch;
  const canApproveFinance =
    isRoot || effectiveActor.role === "ADMIN" || effectiveActor.role === "SUPER_ADMIN" || effectiveActor.role === "FINANCE_ADMIN";
  const canManageGames =
    isRoot || effectiveActor.role === "ADMIN" || effectiveActor.role === "SUPER_ADMIN";
  const canManagePromos =
    isRoot || effectiveActor.role === "ADMIN" || effectiveActor.role === "SUPER_ADMIN";
  const canManageSettings =
    isRoot || effectiveActor.role === "ADMIN" || effectiveActor.role === "SUPER_ADMIN" || effectiveActor.role === "FINANCE_ADMIN";
  const viewStore = getScopedStoreForUser(store, effectiveActor);
  const pendingDepCount = viewStore.deposits.filter((d) => d.status === "PENDING").length;
  const pendingWdrCount = viewStore.withdrawals.filter((w) => w.status === "PENDING").length;

  const navGroups: {
    group: string;
    items: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[];
  }[] = [
    {
      group: "Overview",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        ...(canManageTeams ? [{ id: "teams" as AdminTab, label: "Parallel Teams", icon: Building2 }] : []),
        { id: "users", label: "User Management", icon: Users },
      ],
    },
    {
      group: "Finance",
      items: [
        { id: "deposits", label: "Deposit", icon: ArrowDownToLine, badge: pendingDepCount },
        { id: "withdrawals", label: "Withdrawal", icon: ArrowUpFromLine, badge: pendingWdrCount },
      ],
    },
    ...(canManageGames || canManagePromos
      ? [
          {
            group: "Games & Promos",
            items: [
              ...(canManageGames ? [{ id: "games" as AdminTab, label: "Games Management", icon: Gamepad2 }] : []),
              ...(canManagePromos ? [{ id: "promotions" as AdminTab, label: "Promotions", icon: Gift }] : []),
              ...(canManagePromos ? [{ id: "agency-hub" as AdminTab, label: "Agency & Activity Hub", icon: Users }] : []),
            ],
          },
        ]
      : []),
    {
      group: "Config & Audit",
      items: [
        ...(canManageSettings ? [{ id: "settings" as AdminTab, label: "Setting Config", icon: Settings }] : []),
        { id: "logs", label: "Logs & Support", icon: ScrollText },
      ],
    },
  ];

  const flatNav = navGroups.flatMap((g) => g.items);
  const currentMeta = flatNav.find((n) => n.id === activeTab) || flatNav[0];

  const getToken = () => {
    try {
      const raw = localStorage.getItem("zayran_user");
      return raw ? (JSON.parse(raw).accessToken as string | undefined) : undefined;
    } catch {
      return undefined;
    }
  };

  const handleRefreshAll = () => {
    const token = getToken();
    if (token) {
      syncAdminStoreFromApi(token, isRoot).then((synced) => {
        if (synced) setStore(synced);
        notify("Synced latest live data.");
      });
    } else {
      setStore(loadZayranStore());
      notify("Refreshed local workspace.");
    }
  };

  const handleSignOut = () => {
    setEnteredBranch(null);
    setActiveTab("dashboard");
    setSessionUser(null);
    const loginTarget =
      mode === "SUPER_ROOT" ? PORTAL_PATHS.superRootLogin : PORTAL_PATHS.adminLogin;
    if (typeof window !== "undefined") {
      window.location.replace(loginTarget);
      return;
    }
    setAdminUser(null);
  };

  // --- Store Mutations ---
  const handleCreateTeam = async (payload: {
    code: string;
    name: string;
    adminPassword: string;
    financePassword: string;
    supportPassword: string;
  }) => {
    if (!isRoot) return;
    const token = getToken();
    const existingTeams = store.teams && store.teams.length > 0 ? store.teams : INITIAL_TEAMS;
    if (token) {
      const res = await apiFetch<{ team: AdminTeam }>("/admin/teams", {
        method: "POST",
        token,
        body: JSON.stringify(payload),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
      if (res.ok) {
        const synced = await syncAdminStoreFromApi(token, true);
        if (synced) {
          setStore(synced);
        }
        notify(`Created isolated team ${res.data.team.code} (Admin + Finance + Support)`);
        return;
      }
    }
    const teamId = `team-${payload.code.toLowerCase()}`;
    const slug = payload.code.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (existingTeams.some((t) => t.code === payload.code)) {
      notify(`Team code ${payload.code} already exists.`);
      return;
    }
    const adminId = `adm-${slug}-01`;
    const newTeam: AdminTeam = {
      id: teamId,
      code: payload.code,
      name: payload.name,
      ownerAdminId: adminId,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    const now = new Date().toISOString();
    const newAccounts: ZayranUser[] = [
      {
        id: adminId,
        uid: slug,
        phone: null,
        email: `${slug}admin@zayran.club`,
        password: payload.adminPassword,
        displayName: `${payload.name} Admin`,
        role: "ADMIN",
        teamId,
        teamCode: payload.code,
        teamName: payload.name,
        vipTier: "VIP5",
        country: "AE",
        status: "ACTIVE",
        balance: 100000,
        locked: 0,
        referralCode: `REF_${payload.code}`,
        twoFactorEnabled: true,
        totalWager: 0,
        totalDeposits: 0,
        totalWithdrawals: 0,
        referralsCount: 0,
        createdAt: now,
        lastLoginAt: now,
      },
      {
        id: `adm-${slug}-fin`,
        uid: `${slug}finance`,
        phone: null,
        email: `${slug}finance@zayran.club`,
        password: payload.financePassword,
        displayName: `${payload.name} Finance Controller`,
        role: "FINANCE_ADMIN",
        teamId,
        teamCode: payload.code,
        teamName: payload.name,
        parentAdminId: adminId,
        vipTier: "VIP4",
        country: "AE",
        status: "ACTIVE",
        balance: 25000,
        locked: 0,
        referralCode: `REF_${payload.code}_FIN`,
        twoFactorEnabled: true,
        totalWager: 0,
        totalDeposits: 0,
        totalWithdrawals: 0,
        referralsCount: 0,
        createdAt: now,
        lastLoginAt: now,
      },
      {
        id: `adm-${slug}-sup`,
        uid: `${slug}support`,
        phone: null,
        email: `${slug}support@zayran.club`,
        password: payload.supportPassword,
        displayName: `${payload.name} Support Lead`,
        role: "SUPPORT_ADMIN",
        teamId,
        teamCode: payload.code,
        teamName: payload.name,
        parentAdminId: adminId,
        vipTier: "VIP3",
        country: "AE",
        status: "ACTIVE",
        balance: 10000,
        locked: 0,
        referralCode: `REF_${payload.code}_SUP`,
        twoFactorEnabled: true,
        totalWager: 0,
        totalDeposits: 0,
        totalWithdrawals: 0,
        referralsCount: 0,
        createdAt: now,
        lastLoginAt: now,
      },
    ];
    const next: ZayranStoreState = {
      ...store,
      teams: [...existingTeams, newTeam],
      users: [...newAccounts, ...store.users],
      auditLogs: appendAuditLog(
        store,
        "TEAM_CREATED",
        newTeam.code,
        `Provisioned isolated team ${newTeam.name} with Admin, Finance Controller & Support Lead`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Created isolated team ${newTeam.code} (Admin + Finance + Support)`);
  };

  const handleUpdateTeam = async (
    teamId: string,
    patch: { name?: string; isActive?: boolean; depositsEnabled?: boolean; withdrawalsEnabled?: boolean }
  ) => {
    if (!isRoot) return;
    const token = getToken();
    if (token) {
      const res = await apiFetch(`/admin/teams/${teamId}`, {
        method: "PATCH",
        token,
        body: JSON.stringify(patch),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
    }
    const existingTeams = store.teams && store.teams.length > 0 ? store.teams : INITIAL_TEAMS;
    const prevControls = store.branchControls || {};
    const prevCfg = prevControls[teamId] || { depositsEnabled: true, withdrawalsEnabled: true };
    const nextCfg = {
      depositsEnabled: patch.depositsEnabled !== undefined ? patch.depositsEnabled : prevCfg.depositsEnabled,
      withdrawalsEnabled: patch.withdrawalsEnabled !== undefined ? patch.withdrawalsEnabled : prevCfg.withdrawalsEnabled,
    };
    const next: ZayranStoreState = {
      ...store,
      teams: existingTeams.map((t) =>
        t.id === teamId
          ? {
              ...t,
              ...(patch.name !== undefined ? { name: patch.name } : {}),
              ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
              ...nextCfg,
            }
          : t
      ),
      branchControls: { ...prevControls, [teamId]: nextCfg },
      auditLogs: appendAuditLog(
        store,
        "BRANCH_CONTROLS_UPDATED",
        teamId,
        `Updated branch ${teamId}: ${JSON.stringify(patch)}`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify("Branch settings updated");
  };

  const handleToggleTeam = (teamId: string, isActive: boolean) => {
    void handleUpdateTeam(teamId, { isActive });
  };

  const handleCreateUser = async (payload: {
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
  }) => {
    const token = getToken();
    let createdId = `usr-${Date.now()}`;
    let createdTeamCode = isRoot ? null : adminUser.teamCode || null;
    let createdTeamName = isRoot ? null : adminUser.teamName || null;
    let createdTeamId = isRoot ? payload.teamId || null : adminUser.teamId || null;
    let createdRefCode = `ZAY${payload.uid}${Math.floor(10 + Math.random() * 89)}`;

    if (token) {
      const res = await apiFetch<{
        id: string;
        uid: string;
        teamId?: string | null;
        teamCode?: string | null;
        teamName?: string | null;
        referralCode?: string | null;
      }>("/admin/users", {
        method: "POST",
        token,
        body: JSON.stringify(payload),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
      if (res.ok && res.data?.id) {
        createdId = res.data.id;
        createdTeamId = res.data.teamId ?? createdTeamId;
        createdTeamCode = res.data.teamCode ?? createdTeamCode;
        createdTeamName = res.data.teamName ?? createdTeamName;
        createdRefCode = res.data.referralCode || createdRefCode;
      }
    }

    const newUser: ZayranUser = {
      id: createdId,
      uid: payload.uid,
      phone: payload.phone || null,
      email: payload.email || null,
      password: payload.password,
      displayName: payload.displayName,
      role: payload.role,
      teamId: createdTeamId,
      teamCode: createdTeamCode,
      teamName: createdTeamName,
      parentAdminId: adminUser.id,
      vipTier: payload.vipTier,
      country: payload.country || "IN",
      status: "ACTIVE",
      balance: payload.initialBalance,
      locked: 0,
      referralCode: createdRefCode,
      twoFactorEnabled: isAdminRole(payload.role),
      totalWager: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      referralsCount: 0,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    const next: ZayranStoreState = {
      ...store,
      users: [newUser, ...store.users],
      auditLogs: appendAuditLog(
        store,
        "USER_CREATED",
        newUser.uid,
        `Created ${newUser.role} account ${newUser.displayName} (₹${newUser.balance})`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Created account ${newUser.displayName} (${newUser.uid})`);
  };

  const handleUpdateUser = async (
    userId: string,
    patch: Partial<Pick<ZayranUser, "status" | "vipTier" | "role" | "displayName" | "twoFactorEnabled">>
  ) => {
    const token = getToken();
    if (token) {
      const res = await apiFetch(`/admin/users/${userId}`, {
        method: "PATCH",
        token,
        body: JSON.stringify(patch),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
    }
    const target = store.users.find((u) => u.id === userId);
    const next: ZayranStoreState = {
      ...store,
      users: store.users.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
      auditLogs: appendAuditLog(
        store,
        "USER_UPDATED",
        target?.uid || userId,
        `Updated user fields: ${Object.keys(patch).join(", ")}`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Updated ${target?.displayName || userId}`);
  };

  const handleAdjustWallet = async (
    userId: string,
    direction: "CREDIT" | "DEBIT",
    amount: number,
    reason: string
  ) => {
    const target = store.users.find((u) => u.id === userId);
    if (!target) return;
    if (!Number.isFinite(amount) || amount <= 0) {
      notify("Amount must be greater than zero.");
      return;
    }
    let nextBalance = direction === "CREDIT" ? target.balance + amount : target.balance - amount;
    const token = getToken();
    if (token) {
      const res = await apiFetch<{ balanceAfter: number }>(`/admin/users/${userId}/wallet`, {
        method: "POST",
        token,
        body: JSON.stringify({ type: direction, amount, reason }),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
      if (res.ok && typeof res.data?.balanceAfter === "number") {
        nextBalance = res.data.balanceAfter;
      }
    } else if (direction === "DEBIT" && target.balance < amount) {
      notify("Debit exceeds current user wallet balance.");
      return;
    }
    const next: ZayranStoreState = {
      ...store,
      users: store.users.map((u) => (u.id === userId ? { ...u, balance: nextBalance } : u)),
      auditLogs: appendAuditLog(
        store,
        `WALLET_${direction}`,
        target.uid,
        `${direction} ₹${amount.toLocaleString("en-IN")} (${reason}) • New balance: ₹${nextBalance.toLocaleString("en-IN")}`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`${direction} ₹${amount} applied to ${target.uid}`);
  };

  const handleResetPassword = async (userId: string, newPassword: string) => {
    const token = getToken();
    if (token) {
      const res = await apiFetch(`/admin/users/${userId}/reset-password`, {
        method: "POST",
        token,
        body: JSON.stringify({ password: newPassword }),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
    }
    const target = store.users.find((u) => u.id === userId);
    const next: ZayranStoreState = {
      ...store,
      users: store.users.map((u) => (u.id === userId ? { ...u, password: newPassword } : u)),
      auditLogs: appendAuditLog(
        store,
        "USER_PASSWORD_RESET",
        target?.uid || userId,
        `Password updated for ${target?.displayName || userId}`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Password updated for ${target?.uid || userId}`);
  };

  const handleApproveDeposit = async (id: string, txHash = "", notes = "Approved by admin") => {
    const dep = store.deposits.find((d) => d.id === id);
    if (!dep || dep.status !== "PENDING") return;
    let finalHash =
      txHash || `0xSANDBOX_DEP_${Math.random().toString(16).slice(2, 10).toUpperCase()}`;
    let apiNewBalance: number | null = null;

    const token = getToken();
    if (token) {
      const res = await apiFetch<{ txHash?: string; newBalance?: number }>(
        `/admin/deposits/${id}/approve`,
        {
          method: "POST",
          token,
          body: JSON.stringify({ txHash: finalHash, adminNotes: notes }),
        }
      );
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
      if (res.ok) {
        if (res.data?.txHash) finalHash = res.data.txHash;
        if (typeof res.data?.newBalance === "number") apiNewBalance = res.data.newBalance;
      }
    }

    const next: ZayranStoreState = {
      ...store,
      deposits: store.deposits.map((d) =>
        d.id === id ? { ...d, status: "APPROVED", txHash: finalHash, adminNotes: notes } : d
      ),
      users: store.users.map((u) =>
        u.id === dep.userId
          ? {
              ...u,
              balance: apiNewBalance !== null ? apiNewBalance : u.balance + dep.amount,
              totalDeposits: u.totalDeposits + dep.amount,
            }
          : u
      ),
      auditLogs: appendAuditLog(
        store,
        "DEPOSIT_APPROVED",
        dep.id,
        `Approved ₹${dep.amount.toLocaleString("en-IN")} (${dep.network}) for ${dep.uid}`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Approved deposit ${dep.id} (+₹${dep.amount.toLocaleString("en-IN")})`);
  };

  const handleRejectDeposit = async (id: string, notes = "Rejected by admin") => {
    const dep = store.deposits.find((d) => d.id === id);
    if (!dep || dep.status !== "PENDING") return;
    const token = getToken();
    if (token) {
      const res = await apiFetch(`/admin/deposits/${id}/reject`, {
        method: "POST",
        token,
        body: JSON.stringify({ adminNotes: notes }),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
    }
    const next: ZayranStoreState = {
      ...store,
      deposits: store.deposits.map((d) =>
        d.id === id ? { ...d, status: "REJECTED", adminNotes: notes } : d
      ),
      auditLogs: appendAuditLog(
        store,
        "DEPOSIT_REJECTED",
        dep.id,
        `Rejected ₹${dep.amount.toLocaleString("en-IN")} deposit for ${dep.uid}: ${notes}`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Rejected deposit ${dep.id}`);
  };

  const handleApproveWithdrawal = async (id: string, txHash = "", notes = "Settled via sandbox") => {
    const wdr = store.withdrawals.find((w) => w.id === id);
    if (!wdr || wdr.status !== "PENDING") return;
    const user = store.users.find((u) => u.id === wdr.userId);
    let finalHash =
      txHash || `0xSANDBOX_WDR_${Math.random().toString(16).slice(2, 10).toUpperCase()}`;
    let apiNewBalance: number | null = null;

    const token = getToken();
    if (token) {
      const res = await apiFetch<{ txHash?: string; newBalance?: number }>(
        `/admin/withdrawals/${id}/approve`,
        {
          method: "POST",
          token,
          body: JSON.stringify({ txHash: finalHash, adminNotes: notes }),
        }
      );
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
      if (res.ok) {
        if (res.data?.txHash) finalHash = res.data.txHash;
        if (typeof res.data?.newBalance === "number") apiNewBalance = res.data.newBalance;
      }
    } else if (user && user.balance < wdr.amount) {
      notify(`Insufficient balance for ${wdr.uid} (has ₹${user.balance})`);
      return;
    }

    const next: ZayranStoreState = {
      ...store,
      withdrawals: store.withdrawals.map((w) =>
        w.id === id
          ? {
              ...w,
              status: "COMPLETED",
              txHash: finalHash,
              approvedBy: adminUser.uid,
              adminNotes: notes,
            }
          : w
      ),
      users: store.users.map((u) =>
        u.id === wdr.userId
          ? {
              ...u,
              balance: apiNewBalance !== null ? apiNewBalance : Math.max(0, u.balance - wdr.amount),
              locked: Math.max(0, u.locked - wdr.amount),
              totalWithdrawals: u.totalWithdrawals + wdr.amount,
            }
          : u
      ),
      auditLogs: appendAuditLog(
        store,
        "WITHDRAWAL_APPROVED",
        wdr.id,
        `Settled ₹${wdr.amount.toLocaleString("en-IN")} (${wdr.network}) for ${wdr.uid}`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Completed withdrawal ${wdr.id} (₹${wdr.amount.toLocaleString("en-IN")})`);
  };

  const handleRejectWithdrawal = async (id: string, notes = "Rejected by admin") => {
    const wdr = store.withdrawals.find((w) => w.id === id);
    if (!wdr || wdr.status !== "PENDING") return;
    const token = getToken();
    if (token) {
      const res = await apiFetch(`/admin/withdrawals/${id}/reject`, {
        method: "POST",
        token,
        body: JSON.stringify({ adminNotes: notes }),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
    }
    const next: ZayranStoreState = {
      ...store,
      withdrawals: store.withdrawals.map((w) =>
        w.id === id
          ? { ...w, status: "REJECTED", approvedBy: adminUser.uid, adminNotes: notes }
          : w
      ),
      users: store.users.map((u) =>
        u.id === wdr.userId ? { ...u, locked: Math.max(0, u.locked - wdr.amount) } : u
      ),
      auditLogs: appendAuditLog(
        store,
        "WITHDRAWAL_REJECTED",
        wdr.id,
        `Rejected ₹${wdr.amount.toLocaleString("en-IN")} withdrawal for ${wdr.uid}: ${notes}`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Rejected withdrawal ${wdr.id}`);
  };

  const handleSimulateFinance = async (
    kind: "deposits" | "withdrawals",
    payload: { userId: string; network: UsdtNetwork; amount: number; targetAddress?: string }
  ) => {
    const usr = store.users.find((u) => u.id === payload.userId);
    if (!usr) return;
    const token = getToken();
    if (token) {
      const endpoint = kind === "deposits" ? "/wallet/deposit/sandbox" : "/wallet/withdraw/sandbox";
      const body =
        kind === "deposits"
          ? { userId: usr.id, network: payload.network, amount: payload.amount }
          : {
              userId: usr.id,
              network: payload.network,
              targetAddress: payload.targetAddress || "TUserTestnet99402ABC123",
              amount: payload.amount,
            };
      const res = await apiFetch(endpoint, { method: "POST", token, body: JSON.stringify(body) });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
      if (res.ok) {
        const synced = await syncAdminStoreFromApi(token, isRoot);
        if (synced) setStore(synced);
        notify(`Simulated pending ${kind === "deposits" ? "deposit" : "withdrawal"} for ${usr.uid}`);
        return;
      }
    }
    if (kind === "deposits") {
      const next: ZayranStoreState = {
        ...store,
        deposits: [
          {
            id: `dep-${Date.now().toString().slice(-5)}`,
            userId: usr.id,
            uid: usr.uid,
            displayName: usr.displayName,
            phone: usr.phone,
            vipTier: usr.vipTier,
            network: payload.network,
            depositAddress:
              payload.network === "TRC20"
                ? `T_SANDBOX_${Math.random().toString(16).slice(2, 12).toUpperCase()}`
                : `0xSANDBOX_${Math.random().toString(16).slice(2, 12).toUpperCase()}`,
            amount: payload.amount,
            status: "PENDING",
            isSandbox: true,
            createdAt: new Date().toISOString(),
          },
          ...store.deposits,
        ],
      };
      saveZayranStore(next);
      setStore(next);
      notify(`Simulated pending deposit for ${usr.uid}`);
    } else {
      const next: ZayranStoreState = {
        ...store,
        withdrawals: [
          {
            id: `wdr-${Date.now().toString().slice(-5)}`,
            userId: usr.id,
            uid: usr.uid,
            displayName: usr.displayName,
            phone: usr.phone,
            vipTier: usr.vipTier,
            network: payload.network,
            targetAddress: payload.targetAddress || "TUserTestnet99402ABC123",
            amount: payload.amount,
            status: "PENDING",
            isSandbox: true,
            createdAt: new Date().toISOString(),
          },
          ...store.withdrawals,
        ],
        users: store.users.map((u) =>
          u.id === usr.id ? { ...u, locked: Number((u.locked + payload.amount).toFixed(2)) } : u
        ),
      };
      saveZayranStore(next);
      setStore(next);
      notify(`Simulated pending withdrawal for ${usr.uid}`);
    }
  };

  const handleUpdateGame = async (gameId: string, patch: Partial<ManagedGame>) => {
    const token = getToken();
    if (token) {
      const res = await apiFetch(`/admin/games/${gameId}`, {
        method: "PATCH",
        token,
        body: JSON.stringify(patch),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
    }
    const target = store.games.find((g) => g.id === gameId);
    const next: ZayranStoreState = {
      ...store,
      games: store.games.map((g) => (g.id === gameId ? { ...g, ...patch } : g)),
      auditLogs: appendAuditLog(
        store,
        "GAME_UPDATED",
        target?.name || gameId,
        `Updated game settings (${Object.keys(patch).join(", ")})`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Updated ${target?.name || "game"} configuration`);
  };

  const handleCreateGame = (game: ManagedGame) => {
    const next: ZayranStoreState = {
      ...store,
      games: [...store.games, game],
      auditLogs: appendAuditLog(
        store,
        "GAME_ADDED",
        game.name,
        `Added custom game room ${game.name} (${game.category})`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Added ${game.name} to Games Management`);
  };

  const handleSavePromotions = async (promotions: PromotionsConfig) => {
    const token = getToken();
    if (token) {
      const res = await apiFetch("/admin/promotions", {
        method: "PUT",
        token,
        body: JSON.stringify(promotions),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
    }
    const next: ZayranStoreState = {
      ...store,
      promotions,
      auditLogs: appendAuditLog(
        store,
        "PROMOTIONS_UPDATED",
        "promotions_config",
        "Updated promotion tiers, gift codes, wheel weights, and attendance schedule",
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify("Promotion settings saved & synced to Activity Center!");
  };

  const handleSaveSettings = async (platform: PlatformConfig, popup: PopupConfig) => {
    const token = getToken();
    if (token) {
      const body = adminUser.role === "FINANCE_ADMIN" ? { platform } : { platform, popup };
      const res = await apiFetch("/admin/settings", {
        method: "PUT",
        token,
        body: JSON.stringify(body),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
    }
    const next: ZayranStoreState = {
      ...store,
      platform,
      popup,
      auditLogs: appendAuditLog(
        store,
        "SETTINGS_UPDATED",
        "platform_config",
        `Updated platform limits, security rules, and entry popup (${popup.title})`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify("Platform & Popup configuration saved!");
  };

  const handleResetDemo = () => {
    const fresh = resetZayranStore();
    setStore(fresh);
    notify("Demo workspace restored to clean default state.");
  };

  const handleReplyTicket = async (ticketId: string, reply: string) => {
    const token = getToken();
    if (token) {
      const res = await apiFetch(`/admin/support/${ticketId}`, {
        method: "PATCH",
        token,
        body: JSON.stringify({ reply, status: "RESOLVED" }),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
    }
    const next: ZayranStoreState = {
      ...store,
      tickets: store.tickets.map((t) =>
        t.id === ticketId ? { ...t, reply, status: "RESOLVED" } : t
      ),
      auditLogs: appendAuditLog(
        store,
        "SUPPORT_TICKET_RESOLVED",
        ticketId,
        `Replied & resolved ticket ${ticketId}`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Resolved support ticket ${ticketId}`);
  };

  const handleBroadcast = async (title: string, message: string) => {
    const token = getToken();
    if (token) {
      const res = await apiFetch("/admin/notifications/broadcast", {
        method: "POST",
        token,
        body: JSON.stringify({ title, message }),
      });
      if (!res.ok && !res.offline) {
        notify(`Error: ${res.error}`);
        return;
      }
    }
    const next: ZayranStoreState = {
      ...store,
      platform: {
        ...store.platform,
        marqueeAnnouncement: `${title}: ${message}`,
      },
      auditLogs: appendAuditLog(
        store,
        "NOTIFICATION_BROADCAST",
        isRoot ? "ALL_USERS" : adminUser.teamCode || "TEAM",
        `Broadcast sent: ${title}`,
        adminUser
      ),
    };
    saveZayranStore(next);
    setStore(next);
    notify(`Broadcast "${title}" published to platform ticker!`);
  };

  const selectTab = (id: AdminTab) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  if (mode === "SUPER_ROOT" && isRoot && !enteredBranch) {
    return (
      <>
        <SuperRootCommandCenter
          rootUser={adminUser}
          store={store}
          onRefresh={handleRefreshAll}
          onSignOut={handleSignOut}
          onEnterBranch={(team) => {
            setEnteredBranch(team);
            setActiveTab("dashboard");
          }}
          onCreateTeam={handleCreateTeam}
          onUpdateTeam={handleUpdateTeam}
          onCreateUser={handleCreateUser}
          onUpdateUser={handleUpdateUser}
          onAdjustWallet={handleAdjustWallet}
          onResetPassword={handleResetPassword}
          onApproveDeposit={handleApproveDeposit}
          onRejectDeposit={handleRejectDeposit}
          onApproveWithdrawal={handleApproveWithdrawal}
          onRejectWithdrawal={handleRejectWithdrawal}
          onUpdateGame={handleUpdateGame}
          onCreateGame={handleCreateGame}
          onSavePromotions={handleSavePromotions}
          onSaveSettings={handleSaveSettings}
          onResetDemoData={handleResetDemo}
          onReplyTicket={handleReplyTicket}
          onBroadcast={handleBroadcast}
        />
        {toast && (
          <div className="fixed bottom-4 right-4 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f4f6fb] text-slate-900">
      {/* DESKTOP & TABLET SIDEBAR (>= md) */}
      <aside
        className={`hidden md:flex flex-col bg-slate-950 text-slate-200 border-r border-slate-800 shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${
          sidebarCompact ? "md:w-[76px]" : "md:w-[76px] lg:w-64"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl daman-gradient text-white font-black text-base flex items-center justify-center shrink-0 shadow">
              Z
            </div>
            <div className={`${sidebarCompact ? "hidden" : "hidden lg:block"} min-w-0`}>
              <div className="font-extrabold text-sm text-white truncate">ZayranClub</div>
              <div className="text-[10px] text-amber-300 font-semibold">Admin Console</div>
            </div>
          </div>
          <button
            onClick={() => setSidebarCompact((v) => !v)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            title="Toggle sidebar width"
          >
            {sidebarCompact ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5">
          {navGroups.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <div
                className={`px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 ${
                  sidebarCompact ? "hidden" : "hidden lg:block"
                }`}
              >
                {grp.group}
              </div>
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => selectTab(item.id)}
                    title={item.label}
                    className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold transition-colors min-h-[42px] ${
                      active
                        ? "daman-gradient text-white shadow-sm"
                        : "text-slate-400 hover:text-white hover:bg-slate-900"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span
                        className={`${
                          sidebarCompact ? "hidden" : "hidden lg:inline"
                        } truncate`}
                      >
                        {item.label}
                      </span>
                    </span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                          active
                            ? "bg-white text-[#f95959]"
                            : "bg-amber-400 text-slate-950"
                        } ${sidebarCompact ? "hidden" : "hidden lg:inline"}`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Admin Identity Footer */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          <div className={`px-2 ${sidebarCompact ? "hidden" : "hidden lg:block"}`}>
            <div className="text-xs font-bold text-white truncate">{adminUser.displayName}</div>
            <div className="text-[10px] text-emerald-400 font-semibold">
              {adminUser.role} • {adminUser.uid}
            </div>
          </div>
          <div className="flex flex-col lg:flex-row gap-1.5">
            <Link
              href="/"
              title="Player App"
              className="flex-1 py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-[11px] font-semibold flex items-center justify-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span className={sidebarCompact ? "hidden" : "hidden lg:inline"}>Player App</span>
            </Link>
            <button
              onClick={handleSignOut}
              title="Sign out"
              className="py-2 px-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-[11px] font-semibold flex items-center justify-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className={sidebarCompact ? "hidden" : "hidden lg:inline"}>Exit</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE NAVIGATION DRAWER (< md) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-slate-950 text-slate-100 h-full flex flex-col shadow-2xl z-10">
            <div className="h-14 px-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg daman-gradient text-white font-black flex items-center justify-center">
                  Z
                </div>
                <span className="font-extrabold text-sm">ZayranClub Admin</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {navGroups.map((grp) => (
                <div key={grp.group} className="space-y-1">
                  <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {grp.group}
                  </div>
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => selectTab(item.id)}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-bold min-h-[44px] ${
                          active ? "daman-gradient text-white" : "text-slate-300 hover:bg-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4" /> {item.label}
                        </span>
                        {typeof item.badge === "number" && item.badge > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-800 space-y-2.5">
              <div className="text-xs">
                <div className="font-bold text-white">{adminUser.displayName}</div>
                <div className="text-[11px] text-emerald-400">{adminUser.role}</div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/"
                  className="py-2.5 rounded-xl bg-slate-900 text-center text-xs font-semibold text-slate-200"
                >
                  Player Site
                </Link>
                <button
                  onClick={handleSignOut}
                  className="py-2.5 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-bold"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        {isRoot && enteredBranch && (
          <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-extrabold flex flex-wrap items-center justify-between gap-2">
            <span>
              SUPER ROOT BRANCH VIEW: Operating inside {enteredBranch.name} ({enteredBranch.code})
            </span>
            <button
              onClick={() => setEnteredBranch(null)}
              className="px-3 py-1 rounded-lg bg-slate-950 text-amber-300 hover:bg-slate-800 flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Super Root Command Center
            </button>
          </div>
        )}
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-1 rounded-xl text-slate-700 hover:bg-slate-100 min-w-[42px] min-h-[42px] flex items-center justify-center"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-extrabold text-slate-900 truncate">
                {currentMeta.label}
              </h1>
              <div className="text-[10px] sm:text-[11px] text-slate-500 hidden sm:block">
                RBAC Protected • {adminUser.role} ({adminUser.uid})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" /> 2FA • Demo Mode
            </span>
            <Link
              href={PORTAL_PATHS.adminLogin}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold hidden md:inline-flex"
            >
              Switch Account
            </Link>
            <button
              onClick={handleSignOut}
              className="md:hidden px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold"
            >
              Exit
            </button>
          </div>
        </header>

        {/* Mobile & Tablet Horizontal Quick-Nav Bar (< lg) */}
        <div className="lg:hidden bg-white border-b border-slate-200/70 px-3 py-2 flex gap-1.5 overflow-x-auto">
          {flatNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => selectTab(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 min-h-[36px] ${
                  active
                    ? "daman-gradient text-white shadow-xs"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-300 text-slate-950 text-[10px] font-extrabold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-4 right-4 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Section Body */}
        <main className="flex-1 p-3 sm:p-5 lg:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === "dashboard" && (
            <AdminDashboardSection
              store={viewStore}
              canApproveFinance={canApproveFinance}
              onNavigate={(tab) => setActiveTab(tab as AdminTab)}
              onQuickApproveDeposit={(id) => handleApproveDeposit(id)}
              onQuickRejectDeposit={(id) => handleRejectDeposit(id)}
              onQuickApproveWithdrawal={(id) => handleApproveWithdrawal(id)}
              onQuickRejectWithdrawal={(id) => handleRejectWithdrawal(id)}
            />
          )}

          {activeTab === "teams" && canManageTeams && (
            <AdminTeamsSection
              store={viewStore}
              onCreateTeam={handleCreateTeam}
              onToggleTeam={handleToggleTeam}
            />
          )}

          {activeTab === "users" && (
            <AdminUsersSection
              store={viewStore}
              isRoot={isRoot && !enteredBranch}
              currentRole={effectiveActor.role}
              teams={viewStore.teams || []}
              onCreateUser={handleCreateUser}
              onUpdateUser={handleUpdateUser}
              onAdjustWallet={handleAdjustWallet}
              onResetPassword={handleResetPassword}
            />
          )}

          {activeTab === "deposits" && (
            <AdminFinanceSection
              mode="deposits"
              store={viewStore}
              canAct={canApproveFinance}
              onApprove={handleApproveDeposit}
              onReject={handleRejectDeposit}
              onCreateSimulated={(p) => handleSimulateFinance("deposits", p)}
            />
          )}

          {activeTab === "withdrawals" && (
            <AdminFinanceSection
              mode="withdrawals"
              store={viewStore}
              canAct={canApproveFinance}
              onApprove={handleApproveWithdrawal}
              onReject={handleRejectWithdrawal}
              onCreateSimulated={(p) => handleSimulateFinance("withdrawals", p)}
            />
          )}

          {activeTab === "games" && canManageGames && (
            <AdminGamesSection
              store={viewStore}
              onUpdateGame={handleUpdateGame}
              onCreateGame={handleCreateGame}
            />
          )}

          {activeTab === "promotions" && canManagePromos && (
            <AdminPromotionsSection
              promotions={viewStore.promotions}
              onSavePromotions={handleSavePromotions}
            />
          )}

          {activeTab === "agency-hub" && canManagePromos && (
            <AdminAgencyHubSection store={viewStore} onNotify={notify} />
          )}

          {activeTab === "settings" && canManageSettings && (
            <AdminSettingsSection
              platform={viewStore.platform}
              popup={viewStore.popup}
              isRoot={isRoot && !enteredBranch}
              onSaveSettings={handleSaveSettings}
              onResetDemoData={handleResetDemo}
            />
          )}

          {activeTab === "logs" && (
            <AdminLogsSupportSection
              store={viewStore}
              onReplyTicket={handleReplyTicket}
              onBroadcast={handleBroadcast}
            />
          )}
        </main>
      </div>
    </div>
  );
}
