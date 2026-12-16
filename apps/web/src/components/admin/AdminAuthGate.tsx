"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Lock, UserCheck, ArrowLeft, Eye, EyeOff, KeyRound } from "lucide-react";
import {
  ADMIN_CREDENTIALS,
  ZayranUser,
  authenticateCredentials,
  isAdminRole,
} from "@/lib/zayran-store";

interface AdminAuthGateProps {
  onSuccess: (user: ZayranUser) => void;
}

export function AdminAuthGate({ onSuccess }: AdminAuthGateProps) {
  const [identifier, setIdentifier] = useState("admin@zayran.club");
  const [password, setPassword] = useState("Admin@2026");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await authenticateCredentials(identifier, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (!isAdminRole(res.user.role)) {
      setError("Access denied: This account has PLAYER role. Use an Admin ID/Email.");
      return;
    }
    onSuccess(res.user);
  };

  const quickFill = (adm: ZayranUser) => {
    setIdentifier(adm.email || adm.uid);
    setPassword(adm.password);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
        {/* Left Brand Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#f95959] via-[#e13f4b] to-slate-900 p-6 sm:p-8 flex flex-col justify-between text-white">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Player App
            </Link>
            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/25 text-[11px] font-bold tracking-wide uppercase">
                <ShieldCheck className="w-3.5 h-3.5" /> RBAC Operations Console
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-3 tracking-tight">
                ZayranClub Admin
              </h1>
              <p className="text-xs sm:text-sm text-white/85 mt-2 leading-relaxed">
                Unified responsive console for mobile, tablet, and desktop. Manage users,
                deposits, withdrawals, 7 games, 7 promotion modules, and platform security.
              </p>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-white/20 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-white/80 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" /> Quick-Fill Admin Accounts
            </div>
            <div className="space-y-2">
              {ADMIN_CREDENTIALS.map((adm) => (
                <button
                  key={adm.id}
                  type="button"
                  onClick={() => quickFill(adm)}
                  className="w-full text-left p-2.5 rounded-xl bg-black/25 hover:bg-black/40 border border-white/15 transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{adm.displayName}</div>
                    <div className="text-[11px] text-white/75 truncate">
                      {adm.uid} • {adm.email}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-white/15 text-[10px] font-bold shrink-0">
                    {adm.role.replace("_ADMIN", "")}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center bg-slate-900">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white">Sign in to Admin Panel</h2>
            <p className="text-xs text-slate-400 mt-1">
              Enter your Admin ID (e.g. ADMIN01), Email, or Phone number
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Admin ID / Email / Phone
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@zayran.club or ADMIN01"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-[#f95959]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPw ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-[#f95959]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2 top-1.5 p-2 text-slate-400 hover:text-white"
                  aria-label="Toggle password visibility"
                >
                  {showPw ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl daman-gradient text-white font-bold text-sm shadow-lg hover:opacity-95 active:scale-[0.99] transition-transform disabled:opacity-50"
            >
              {loading ? "Verifying Credentials..." : "Unlock Admin Console"}
            </button>
          </form>

          <div className="mt-6 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300">Default Super Admin Credentials</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <span>
                ID: <code className="text-amber-300">ADMIN01</code>
              </span>
              <span>
                Email: <code className="text-amber-300">admin@zayran.club</code>
              </span>
              <span>
                Phone: <code className="text-amber-300">9999990001</code>
              </span>
              <span>
                PW: <code className="text-emerald-300">Admin@2026</code>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
