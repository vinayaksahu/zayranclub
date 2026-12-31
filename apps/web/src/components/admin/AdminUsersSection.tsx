"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  UserPlus,
  Copy,
  Check,
  Edit3,
  ExternalLink,
  Wallet,
  KeyRound,
  Ban,
  CheckCircle2,
  PauseCircle,
  X,
  Users,
  ShieldCheck,
} from "lucide-react";
import {
  AdminRole,
  AdminTeam,
  UserRole,
  UserStatus,
  ZayranStoreState,
  ZayranUser,
  getNextUid,
  getSessionUser,
  isAdminRole,
} from "@/lib/zayran-store";
import {
  BDG_INVITATION_BONUS_TIERS,
  computeUserReferralSummary,
  computeUserVipInfo,
  getUserExt,
  loadBdgExt,
  startImpersonatingUser,
} from "@/lib/bdg-referral";

interface AdminUsersSectionProps {
  store: ZayranStoreState;
  isRoot?: boolean;
  currentRole?: UserRole;
  teams?: AdminTeam[];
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
  }) => void;
  onUpdateUser: (
    userId: string,
    patch: Partial<Pick<ZayranUser, "status" | "vipTier" | "role" | "displayName" | "twoFactorEnabled">>
  ) => void;
  onAdjustWallet: (userId: string, direction: "CREDIT" | "DEBIT", amount: number, reason: string) => void;
  onResetPassword: (userId: string, newPassword: string) => void;
}

const VIP_TIERS = ["VIP0", "VIP1", "VIP2", "VIP3", "VIP4", "VIP5"];
const ALL_ROLES: UserRole[] = ["PLAYER", "ADMIN", "FINANCE_ADMIN", "SUPPORT_ADMIN"];
const TEAM_ASSIGNABLE_ROLES: UserRole[] = ["PLAYER", "FINANCE_ADMIN", "SUPPORT_ADMIN"];

function statusBadgeClass(status: UserStatus) {
  if (status === "ACTIVE") return "bg-emerald-100 text-emerald-700";
  if (status === "SUSPENDED") return "bg-amber-100 text-amber-800";
  return "bg-rose-100 text-rose-700";
}

export function AdminUsersSection({
  store,
  isRoot = false,
  currentRole = "ADMIN",
  teams = [],
  onCreateUser,
  onUpdateUser,
  onAdjustWallet,
  onResetPassword,
}: AdminUsersSectionProps) {
  const canCreateUsers =
    isRoot || currentRole === "ADMIN" || currentRole === "SUPER_ADMIN";
  const canEditStatus =
    isRoot || currentRole === "ADMIN" || currentRole === "SUPER_ADMIN" || currentRole === "SUPPORT_ADMIN";
  const canChangeRole =
    isRoot || currentRole === "ADMIN" || currentRole === "SUPER_ADMIN";
  const canAdjustWallet =
    isRoot || currentRole === "ADMIN" || currentRole === "SUPER_ADMIN" || currentRole === "FINANCE_ADMIN";
  const canResetPassword =
    isRoot || currentRole === "ADMIN" || currentRole === "SUPER_ADMIN";
  const assignableRoles = isRoot ? ALL_ROLES : TEAM_ASSIGNABLE_ROLES;

  const [subTab, setSubTab] = useState<"directory" | "credentials">("directory");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | UserStatus>("ALL");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "PLAYER" | "ADMIN_ONLY">("ALL");
  const [vipFilter, setVipFilter] = useState<string>("ALL");

  const [selectedUser, setSelectedUser] = useState<ZayranUser | null>(null);
  const [modalTab, setModalTab] = useState<"manage" | "business" | "team" | "rewards">("manage");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Wallet adjustment form state
  const [adjDir, setAdjDir] = useState<"CREDIT" | "DEBIT">("CREDIT");
  const [adjAmount, setAdjAmount] = useState("500");
  const [adjReason, setAdjReason] = useState("Bonus / Demo Credit Adjustment");
  const [adjError, setAdjError] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwError, setPwError] = useState("");

  // Create user state
  const [newUid, setNewUid] = useState(() => getNextUid(store.users));
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPw, setNewPw] = useState("Zayran@2026");
  const [newRole, setNewRole] = useState<UserRole>("PLAYER");
  const [newVip, setNewVip] = useState("VIP1");
  const [newCountry, setNewCountry] = useState("IN");
  const [newBalance, setNewBalance] = useState("10000");
  const [newTeamId, setNewTeamId] = useState(teams[0]?.id || "");
  const [createError, setCreateError] = useState("");

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.users.filter((u) => {
      if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
      if (roleFilter === "PLAYER" && u.role !== "PLAYER") return false;
      if (roleFilter === "ADMIN_ONLY" && !isAdminRole(u.role)) return false;
      if (vipFilter !== "ALL" && u.vipTier !== vipFilter) return false;
      if (!q) return true;
      return (
        u.uid.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q)
      );
    });
  }, [store.users, search, statusFilter, roleFilter, vipFilter]);

  const activeUserRecord = selectedUser
    ? store.users.find((u) => u.id === selectedUser.id) || selectedUser
    : null;

  const activeUserRefSummary = useMemo(
    () => computeUserReferralSummary(store, activeUserRecord),
    [store, activeUserRecord]
  );

  const activeUserExt = useMemo(() => {
    if (!activeUserRecord || typeof window === "undefined") return null;
    return getUserExt(loadBdgExt(), activeUserRecord.id);
  }, [activeUserRecord]);

  const activeUserVip = useMemo(
    () => computeUserVipInfo(Number(activeUserRecord?.totalWager || 0)),
    [activeUserRecord]
  );

  const handleOpenUserPortal = (target: ZayranUser) => {
    const currentAdmin = getSessionUser();
    const adminFallback: ZayranUser =
      currentAdmin || {
        ...target,
        role: currentRole,
        displayName: "Admin",
      };
    startImpersonatingUser(adminFallback, target);
    window.location.href = "/main";
  };

  const copyText = (text: string, tag: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(tag);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError("");
    const uidClean = newUid.trim() || getNextUid(store.users);
    if (!newName.trim()) {
      setCreateError("Display name is required.");
      return;
    }
    if (!newPhone.trim() && !newEmail.trim()) {
      setCreateError("Provide at least a phone number or email.");
      return;
    }
    if (newPw.length < 6) {
      setCreateError("Password must be at least 6 characters.");
      return;
    }
    const bal = Number(newBalance);
    if (!Number.isFinite(bal) || bal < 0) {
      setCreateError("Initial balance must be zero or greater.");
      return;
    }
    const duplicate = store.users.find(
      (u) =>
        u.uid.toLowerCase() === uidClean.toLowerCase() ||
        (newPhone.trim() && u.phone === newPhone.trim()) ||
        (newEmail.trim() && u.email?.toLowerCase() === newEmail.trim().toLowerCase())
    );
    if (duplicate) {
      setCreateError("A user with this UID, phone, or email already exists.");
      return;
    }
    onCreateUser({
      uid: uidClean,
      phone: newPhone.trim(),
      email: newEmail.trim(),
      password: newPw,
      displayName: newName.trim(),
      role: newRole,
      vipTier: newVip,
      country: newCountry,
      initialBalance: bal,
      ...(isRoot && newTeamId ? { teamId: newTeamId } : {}),
    });
    setShowCreateModal(false);
    setNewName("");
    setNewPhone("");
    setNewEmail("");
  };

  const dummyPlayers = store.users.filter((u) => u.role === "PLAYER" && u.uid.startsWith("ZC10"));
  const adminAccounts = store.users.filter((u) => isAdminRole(u.role));

  return (
    <div className="space-y-4">
      {/* Header + Subtabs */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSubTab("directory")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[40px] transition-colors ${
              subTab === "directory"
                ? "daman-gradient text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Users className="w-4 h-4" /> All Users ({store.users.length})
          </button>
          <button
            onClick={() => setSubTab("credentials")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[40px] transition-colors ${
              subTab === "credentials"
                ? "daman-gradient text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <KeyRound className="w-4 h-4" /> {dummyPlayers.length} Player IDs &amp; Admin PWs
          </button>
        </div>

        {canCreateUsers && (
          <button
            onClick={() => {
              setCreateError("");
              setNewUid(getNextUid(store.users));
              setNewTeamId(teams[0]?.id || "");
              setShowCreateModal(true);
            }}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 min-h-[40px]"
          >
            <UserPlus className="w-4 h-4" /> Create User / Admin
          </button>
        )}
      </div>

      {subTab === "credentials" ? (
        <div className="space-y-4">
          {/* Admin Credentials Card */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#f95959]" /> Admin Login Credentials
                </h3>
                <p className="text-xs text-slate-500">
                  Use any UID, Email, or Phone below to sign into the Admin Console
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {adminAccounts.map((adm) => (
                <div
                  key={adm.id}
                  className="p-3.5 rounded-xl bg-slate-900 text-white space-y-2 border border-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{adm.displayName}</span>
                    <span className="px-2 py-0.5 rounded bg-[#f95959] text-[10px] font-bold">
                      {adm.role}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 space-y-1 font-mono">
                    <div>UID: {adm.uid}</div>
                    <div>Email: {adm.email}</div>
                    <div>Phone: {adm.phone}</div>
                    <div className="text-emerald-300">PW: {adm.password}</div>
                  </div>
                  <button
                    onClick={() =>
                      copyText(`${adm.email} / ${adm.password}`, `adm-${adm.id}`)
                    }
                    className="w-full py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold flex items-center justify-center gap-1"
                  >
                    {copiedId === `adm-${adm.id}` ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Email &amp; PW
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Dummy Player Accounts */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {dummyPlayers.length} Dummy Player Credentials (Phone / Email / UID &amp; Password)
              </h3>
              <p className="text-xs text-slate-500">
                Sign in with Phone, Email, or UID on the member sign-in portal
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {dummyPlayers.map((u) => (
                <div
                  key={u.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {u.displayName} ({u.uid})
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {u.vipTier} • ₹{u.balance.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadgeClass(u.status)}`}>
                      {u.status}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-[11px] font-mono space-y-0.5 text-slate-700">
                    <div>Phone: {u.phone}</div>
                    <div>Email: {u.email}</div>
                    <div className="font-bold text-emerald-700">PW: {u.password}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => copyText(`${u.phone} / ${u.password}`, `usr-${u.id}`)}
                      className="flex-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold flex items-center justify-center gap-1"
                    >
                      {copiedId === `usr-${u.id}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy ID/PW
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setSelectedUser(u)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-semibold"
                    >
                      Manage
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Filters Bar */}
          <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
            <div className="lg:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search UID, Name, Phone, Email..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#f95959]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | UserStatus)}
              className="lg:col-span-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="BANNED">Banned</option>
            </select>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as "ALL" | "PLAYER" | "ADMIN_ONLY")}
              className="lg:col-span-3 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
            >
              <option value="ALL">All Roles</option>
              <option value="PLAYER">Players Only</option>
              <option value="ADMIN_ONLY">Admins Only</option>
            </select>
            <select
              value={vipFilter}
              onChange={(e) => setVipFilter(e.target.value)}
              className="lg:col-span-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
            >
              <option value="ALL">All VIP</option>
              {VIP_TIERS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          {/* Mobile Stacked Cards (< md) */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 truncate">
                        {u.displayName}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                        {u.uid}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {u.phone || "-"} • {u.email || "-"}
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${statusBadgeClass(u.status)}`}>
                    {u.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-2.5 text-xs">
                  <div>
                    <div className="text-[10px] text-slate-400">Balance</div>
                    <div className="font-bold text-slate-900 tabular-nums">
                      ₹{u.balance.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">VIP / Role</div>
                    <div className="font-bold text-amber-600">
                      {u.vipTier} • {u.role === "PLAYER" ? "User" : u.role.replace("_ADMIN", "")}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">PW</div>
                    <div className="font-mono font-bold text-emerald-700 truncate">{u.password}</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenUserPortal(u)}
                    className="px-3 py-2.5 rounded-xl border border-amber-400 bg-amber-50 text-amber-800 text-xs font-bold flex items-center justify-center gap-1 min-h-[40px]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Portal
                  </button>
                  <button
                    onClick={() => {
                      setModalTab("manage");
                      setSelectedUser(u);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 min-h-[40px]"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Track &amp; Manage
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet & Desktop Data Table (>= md) */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">User / UID</th>
                    <th className="py-3 px-4">Phone / Email</th>
                    <th className="py-3 px-4">Role &amp; VIP</th>
                    <th className="py-3 px-4 text-right">Wallet (ZC)</th>
                    <th className="py-3 px-4">Password</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{u.displayName}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {u.uid} • {u.country}
                          {isRoot && u.teamCode ? ` • ${u.teamCode}` : ""}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800">{u.phone || "—"}</div>
                        <div className="text-[11px] text-slate-400">{u.email || "—"}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              isAdminRole(u.role)
                                ? "bg-indigo-100 text-indigo-700"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {u.role}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold">
                            {u.vipTier}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-slate-900 tabular-nums">
                        ₹{u.balance.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-emerald-700 font-semibold">
                        {u.password}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${statusBadgeClass(
                            u.status
                          )}`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenUserPortal(u)}
                            className="px-2.5 py-1.5 rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold inline-flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" /> Portal
                          </button>
                          <button
                            onClick={() => {
                              setModalTab("manage");
                              setSelectedUser(u);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold"
                          >
                            Inspect / Track
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredUsers.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-500">
                No users match your search and filter criteria.
              </div>
            )}
          </div>
        </>
      )}

      {/* User Detail & Management Modal / Drawer */}
      {activeUserRecord && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {activeUserRecord.displayName} ({activeUserRecord.uid})
                </h3>
                <p className="text-xs text-slate-500">
                  {activeUserRecord.phone || "No phone"} • {activeUserRecord.email || "No email"}
                </p>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 text-xs">
              {/* Open Portal CTA + Tracker Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "manage", label: "Manage" },
                      { id: "business", label: "Business" },
                      { id: "team", label: `Team (${activeUserRefSummary.team.registers})` },
                      { id: "rewards", label: "Rewards" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setModalTab(t.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        modalTab === t.id
                          ? "daman-gradient text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenUserPortal(activeUserRecord)}
                  className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold text-xs inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open User Portal
                </button>
              </div>

              {modalTab === "business" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Agency Level</div>
                      <div className="text-base font-extrabold text-[#f95959]">
                        {activeUserRefSummary.agencyLevel.level}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Team Deposits</div>
                      <div className="text-base font-extrabold text-emerald-700">
                        ₹{activeUserRefSummary.team.depositAmount.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Team Wager / Business</div>
                      <div className="text-base font-extrabold text-slate-900">
                        ₹{activeUserRefSummary.team.betAmount.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Directs / Team</div>
                      <div className="text-base font-extrabold text-indigo-700">
                        {activeUserRefSummary.direct.registers} / {activeUserRefSummary.team.registers}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Total Commission</div>
                      <div className="text-base font-extrabold text-amber-700">
                        ₹{activeUserRefSummary.totalCommission.toFixed(2)}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Invite Code</div>
                      <div className="text-sm font-mono font-bold text-slate-900">
                        {activeUserRecord.referralCode}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">VIP / EXP</div>
                      <div className="text-sm font-extrabold text-amber-700">
                        {activeUserVip.current.name} ({activeUserVip.exp.toLocaleString("en-IN")})
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Safe Vault Balance</div>
                      <div className="text-sm font-extrabold text-emerald-700">
                        ₹{(activeUserExt?.safeBalance || 0).toFixed(2)}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Attendance / Weekly Pass</div>
                      <div className="text-xs font-bold text-slate-800">
                        Day {activeUserExt?.attendanceStreak || 0} ·{" "}
                        {activeUserExt?.activeWeeklyPass ? activeUserExt.activeWeeklyPass.name : "No Pass"}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Rebate Total</div>
                      <div className="text-sm font-extrabold text-indigo-700">
                        ₹{(activeUserExt?.rebateTotal || 0).toFixed(2)}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Coupons / Unread Msgs</div>
                      <div className="text-sm font-extrabold text-slate-900">
                        {(activeUserExt?.coupons.filter((c) => c.status === "UNUSED").length || 0)} /{" "}
                        {(activeUserExt?.notifications.filter((n) => !n.read).length || 0)}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-400">Claimed Invite Tiers</div>
                      <div className="text-sm font-extrabold text-emerald-700">
                        {activeUserExt?.claimedInviteBonusIds.length || 0} / 13
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {modalTab === "team" && (
                <div className="space-y-3">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-1.5 pr-2">Tier</th>
                          <th className="py-1.5 px-2">Members</th>
                          <th className="py-1.5 px-2">Deposits</th>
                          <th className="py-1.5 px-2">Bet Volume</th>
                          <th className="py-1.5 pl-2 text-right">Commission</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeUserRefSummary.tierSummary.map((t) => (
                          <tr key={t.tier}>
                            <td className="py-1.5 pr-2 font-bold text-[#f95959]">Tier {t.tier}</td>
                            <td className="py-1.5 px-2">{t.members}</td>
                            <td className="py-1.5 px-2">₹{t.depositAmount.toLocaleString("en-IN")}</td>
                            <td className="py-1.5 px-2">₹{t.betAmount.toLocaleString("en-IN")}</td>
                            <td className="py-1.5 pl-2 text-right font-semibold text-emerald-700">
                              ₹{t.commission.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {activeUserRefSummary.subordinates.length === 0 ? (
                    <div className="text-center text-slate-400 py-4">No subordinates found.</div>
                  ) : (
                    <div className="space-y-1.5 max-h-52 overflow-y-auto">
                      {activeUserRefSummary.subordinates.map((s) => (
                        <div key={s.user.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-[11px]">
                          <div>
                            <div className="font-bold text-slate-900">
                              {s.user.displayName} (UID:{s.user.uid})
                            </div>
                            <div className="text-slate-500">
                              Tier {s.tier} · Dep ₹{s.depositAmount} · Bet ₹{s.betAmount}
                            </div>
                          </div>
                          <span className="font-bold text-emerald-700">₹{s.commission.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {modalTab === "rewards" && (
                <div className="space-y-2">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-semibold">
                    Qualified Directs (₹300+ deposit): {activeUserRefSummary.direct.depositCount}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {BDG_INVITATION_BONUS_TIERS.map((t) => {
                      const ok = activeUserRefSummary.direct.depositCount >= t.invitees;
                      return (
                        <div
                          key={t.id}
                          className={`p-2.5 rounded-xl border text-[11px] ${
                            ok
                              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                              : "bg-slate-50 border-slate-200 text-slate-600"
                          }`}
                        >
                          <div className="font-bold">
                            {t.label} ({t.invitees.toLocaleString("en-IN")})
                          </div>
                          <div className="font-semibold">₹{t.reward.toLocaleString("en-IN")}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {modalTab === "manage" && (
              <>
              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] text-slate-400">Wallet Balance</div>
                  <div className="text-base font-extrabold text-emerald-700 tabular-nums mt-0.5">
                    ₹{activeUserRecord.balance.toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] text-slate-400">Total Wager</div>
                  <div className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                    ₹{activeUserRecord.totalWager.toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] text-slate-400">Referrals</div>
                  <div className="text-base font-extrabold text-indigo-600 tabular-nums mt-0.5">
                    {activeUserRecord.referralsCount}
                  </div>
                </div>
              </div>

              {/* Status Controls */}
              {canEditStatus && (
                <div className="space-y-2">
                  <label className="block font-bold text-slate-700">Account Status</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { status: "ACTIVE", icon: CheckCircle2, label: "Active", cls: "border-emerald-500 bg-emerald-50 text-emerald-700" },
                        { status: "SUSPENDED", icon: PauseCircle, label: "Suspend", cls: "border-amber-500 bg-amber-50 text-amber-800" },
                        { status: "BANNED", icon: Ban, label: "Ban", cls: "border-rose-500 bg-rose-50 text-rose-700" },
                      ] as const
                    ).map((item) => {
                      const Icon = item.icon;
                      const active = activeUserRecord.status === item.status;
                      return (
                        <button
                          key={item.status}
                          onClick={() => onUpdateUser(activeUserRecord.id, { status: item.status })}
                          className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 min-h-[42px] ${
                            active ? item.cls : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <Icon className="w-4 h-4" /> {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* VIP & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">VIP Tier</label>
                  <select
                    disabled={!canEditStatus}
                    value={activeUserRecord.vipTier}
                    onChange={(e) => onUpdateUser(activeUserRecord.id, { vipTier: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold disabled:opacity-60"
                  >
                    {VIP_TIERS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">RBAC Role</label>
                  <select
                    disabled={!canChangeRole}
                    value={activeUserRecord.role}
                    onChange={(e) =>
                      onUpdateUser(activeUserRecord.id, { role: e.target.value as AdminRole | "PLAYER" })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold disabled:opacity-60"
                  >
                    {Array.from(new Set([...assignableRoles, activeUserRecord.role])).map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Wallet Adjustment */}
              {canAdjustWallet && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-[#f95959]" /> Manual Wallet Credit / Debit
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAdjDir("CREDIT");
                        setAdjError("");
                      }}
                      className={`py-2 rounded-xl font-bold ${
                        adjDir === "CREDIT"
                          ? "bg-emerald-600 text-white"
                          : "bg-white border border-slate-200 text-slate-600"
                      }`}
                    >
                      + Credit ZC
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAdjDir("DEBIT");
                        setAdjError("");
                      }}
                      className={`py-2 rounded-xl font-bold ${
                        adjDir === "DEBIT"
                          ? "bg-rose-600 text-white"
                          : "bg-white border border-slate-200 text-slate-600"
                      }`}
                    >
                      - Debit ZC
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="1"
                      value={adjAmount}
                      onChange={(e) => setAdjAmount(e.target.value)}
                      placeholder="Amount"
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 font-bold"
                    />
                    <input
                      type="text"
                      value={adjReason}
                      onChange={(e) => setAdjReason(e.target.value)}
                      placeholder="Audit reason"
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200"
                    />
                  </div>
                  {adjError && (
                    <div className="text-rose-600 font-semibold">{adjError}</div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAdjError("");
                      const amt = Number(adjAmount);
                      if (!Number.isFinite(amt) || amt <= 0) {
                        setAdjError("Enter a valid positive amount.");
                        return;
                      }
                      if (adjDir === "DEBIT" && activeUserRecord.balance < amt) {
                        setAdjError("Debit exceeds current user balance.");
                        return;
                      }
                      onAdjustWallet(activeUserRecord.id, adjDir, amt, adjReason);
                    }}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold min-h-[40px]"
                  >
                    Apply {adjDir} of ₹{Number(adjAmount || 0).toLocaleString("en-IN")}
                  </button>
                </div>
              )}

              {/* Password Reset */}
              {canResetPassword && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4 text-amber-600" /> Password Reset
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      Current: {activeUserRecord.password}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password (min 6 chars)"
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setPwError("");
                        if (newPassword.trim().length < 6) {
                          setPwError("New password must be at least 6 characters.");
                          return;
                        }
                        onResetPassword(activeUserRecord.id, newPassword.trim());
                        setNewPassword("");
                      }}
                      className="px-4 py-2 rounded-xl daman-gradient text-white font-bold shrink-0"
                    >
                      Update PW
                    </button>
                  </div>
                  {pwError && (
                    <div className="text-rose-600 font-semibold">{pwError}</div>
                  )}
                </div>
              )}
              </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Create New User / Admin</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">UID</label>
                  <input
                    type="text"
                    required
                    value={newUid}
                    onChange={(e) => setNewUid(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Display Name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Zayed Khan"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="9000000011"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="user11@zayran.demo"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Password</label>
                  <input
                    type="text"
                    required
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Initial Balance (ZC)</label>
                  <input
                    type="number"
                    required
                    value={newBalance}
                    onChange={(e) => setNewBalance(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                  >
                    {assignableRoles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">VIP Tier</label>
                  <select
                    value={newVip}
                    onChange={(e) => setNewVip(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                  >
                    {VIP_TIERS.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Country</label>
                  <input
                    type="text"
                    value={newCountry}
                    onChange={(e) => setNewCountry(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
              </div>
              {isRoot && teams.length > 0 && (
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Assign Team</label>
                  <select
                    value={newTeamId}
                    onChange={(e) => setNewTeamId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                  >
                    <option value="">No team (Global)</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {createError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
                  {createError}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded-xl daman-gradient text-white font-bold text-sm"
              >
                Create Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
