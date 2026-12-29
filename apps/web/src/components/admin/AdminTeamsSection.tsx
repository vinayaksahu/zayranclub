"use client";

import React, { useState } from "react";
import { Building2, Plus, Power, Users, ShieldCheck, Copy, Check } from "lucide-react";
import { AdminTeam, ZayranStoreState } from "@/lib/zayran-store";
import { PORTAL_PATHS } from "@/lib/portal-paths";

interface AdminTeamsSectionProps {
  store: ZayranStoreState;
  onCreateTeam: (payload: {
    code: string;
    name: string;
    adminPassword: string;
    financePassword: string;
    supportPassword: string;
  }) => void;
  onToggleTeam: (teamId: string, isActive: boolean) => void;
}

export function AdminTeamsSection({
  store,
  onCreateTeam,
  onToggleTeam,
}: AdminTeamsSectionProps) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [adminPassword, setAdminPassword] = useState("Team@2026");
  const [financePassword, setFinancePassword] = useState("Fin@2026");
  const [supportPassword, setSupportPassword] = useState("Sup@2026");
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState("");
  const [copiedKey, setCopiedKey] = useState("");

  const teams: AdminTeam[] = store.teams || [];

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_");
    if (cleanCode.length < 3) {
      setFormError("Team code must be at least 3 characters (letters, digits, _).");
      return;
    }
    if (adminPassword.length < 6) {
      setFormError("Admin password must be at least 6 characters.");
      return;
    }
    if (financePassword && financePassword.length < 6) {
      setFormError("Finance password must be at least 6 characters.");
      return;
    }
    if (supportPassword && supportPassword.length < 6) {
      setFormError("Support password must be at least 6 characters.");
      return;
    }
    onCreateTeam({
      code: cleanCode,
      name: name.trim() || cleanCode,
      adminPassword,
      financePassword: financePassword || adminPassword,
      supportPassword: supportPassword || adminPassword,
    });
    setCode("");
    setName("");
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-500" />
            Parallel Team Admins
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Each team is completely isolated. Admins cannot see each other or this root console.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          {showForm ? "Close Form" : "Create Team Admin"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-4 sm:p-6 rounded-2xl border border-amber-200 shadow-sm space-y-4"
        >
          <div className="text-sm font-bold text-slate-900">
            Provision New Isolated Team (Admin + Finance Controller + Support Lead)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Team Code (Login ID)
              </label>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. ROHAN"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono uppercase focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Display Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rohan"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Team Admin Password
              </label>
              <input
                required
                minLength={6}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Finance Controller Password
              </label>
              <input
                minLength={6}
                value={financePassword}
                onChange={(e) => setFinancePassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Support Lead Password
              </label>
              <input
                minLength={6}
                value={supportPassword}
                onChange={(e) => setSupportPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
          {formError && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {formError}
            </div>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold"
            >
              Create Isolated Team
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {teams.map((team) => {
          const teamUsers = store.users.filter(
            (u) => u.teamId === team.id || u.teamCode === team.code
          );
          const teamAdmin = teamUsers.find((u) => u.role === "ADMIN");
          const teamFinance = teamUsers.find((u) => u.role === "FINANCE_ADMIN");
          const teamSupport = teamUsers.find((u) => u.role === "SUPPORT_ADMIN");
          const players = teamUsers.filter((u) => u.role === "PLAYER");
          const totalBal = players.reduce((s, p) => s + p.balance, 0);

          const fmtPw = (pw?: string) => (pw && pw !== "********" ? pw : "(set on creation)");
          const copyBlock = [
            `Team: ${team.name} (${team.code})`,
            `Login URL: ${PORTAL_PATHS.adminLogin}`,
            teamAdmin ? `Admin: ${teamAdmin.uid} / ${fmtPw(teamAdmin.password)}` : "",
            teamFinance ? `Finance: ${teamFinance.uid} / ${fmtPw(teamFinance.password)}` : "",
            teamSupport ? `Support: ${teamSupport.uid} / ${fmtPw(teamSupport.password)}` : "",
          ]
            .filter(Boolean)
            .join("\n");

          return (
            <div
              key={team.id}
              className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xs ${
                team.isActive ? "border-slate-200/80" : "border-rose-200 bg-rose-50/30"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-mono font-bold text-amber-600">{team.code}</div>
                    <h3 className="text-sm font-extrabold text-slate-900 truncate">{team.name}</h3>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      team.isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {team.isActive ? "ACTIVE" : "DISABLED"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                      <Users className="w-3 h-3" /> Users
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
                      {players.length}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] font-semibold text-slate-500">Wallet Pool</div>
                    <div className="text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
                      ₹{totalBal.toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px] bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-600 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-700" /> Admin:
                    </span>
                    <span className="font-mono text-slate-900 truncate">
                      {teamAdmin?.uid || "-"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-600">Finance Controller:</span>
                    <span className="font-mono text-slate-900 truncate">
                      {teamFinance?.uid || "-"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-600">Support Lead:</span>
                    <span className="font-mono text-slate-900 truncate">
                      {teamSupport?.uid || "-"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => copyText(team.id, copyBlock)}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1.5"
                >
                  {copiedKey === team.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Creds
                    </>
                  )}
                </button>
                <button
                  onClick={() => onToggleTeam(team.id, !team.isActive)}
                  className={`py-2 px-3 rounded-xl text-[11px] font-bold flex items-center gap-1 ${
                    team.isActive
                      ? "bg-rose-50 hover:bg-rose-100 text-rose-600"
                      : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  {team.isActive ? "Pause" : "Enable"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
