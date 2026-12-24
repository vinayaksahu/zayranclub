"use client";

import React, { useState } from "react";
import { ShieldCheck, Lock, UserCheck, Eye, EyeOff } from "lucide-react";
import {
  ZayranUser,
  authenticateCredentials,
  isAdminRole,
} from "@/lib/zayran-store";

interface AdminAuthGateProps {
  onSuccess: (user: ZayranUser) => void;
}

export function AdminAuthGate({ onSuccess }: AdminAuthGateProps) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await authenticateCredentials(identifier, password, "ADMIN");
    setLoading(false);
    if (!res.ok) {
      setError("Invalid credentials.");
      return;
    }
    if (!isAdminRole(res.user.role)) {
      setError("Invalid credentials.");
      return;
    }
    onSuccess(res.user);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl daman-gradient text-white flex items-center justify-center mb-3 shadow-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-white">Admin Console</h1>
          <p className="text-xs text-slate-400 mt-1">
            Sign in with your Admin, Finance Controller, or Support Lead ID
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Admin ID / Email
            </label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter your ID or email"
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
                placeholder="Enter password"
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
            {loading ? "Verifying Credentials..." : "Sign In to Console"}
          </button>
        </form>
      </div>
    </div>
  );
}
