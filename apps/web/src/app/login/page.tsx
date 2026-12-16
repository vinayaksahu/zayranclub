"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, KeyRound } from "lucide-react";
import {
  ADMIN_CREDENTIALS,
  DUMMY_USERS,
  authenticateCredentials,
  isAdminRole,
} from "@/lib/zayran-store";

const countryCodes = [
  { code: "+91", name: "India" },
  { code: "+971", name: "UAE" },
  { code: "+966", name: "Saudi Arabia" },
  { code: "+974", name: "Qatar" },
  { code: "+973", name: "Bahrain" },
  { code: "+965", name: "Kuwait" },
  { code: "+968", name: "Oman" },
  { code: "+1", name: "USA / Canada" },
  { code: "+44", name: "United Kingdom" },
  { code: "+65", name: "Singapore" },
  { code: "+60", name: "Malaysia" },
  { code: "+61", name: "Australia" },
  { code: "+92", name: "Pakistan" },
  { code: "+880", name: "Bangladesh" },
  { code: "+977", name: "Nepal" },
  { code: "+66", name: "Thailand" },
  { code: "+62", name: "Indonesia" },
  { code: "+84", name: "Vietnam" },
  { code: "+86", name: "China" },
  { code: "+81", name: "Japan" },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"phone" | "email">("phone");
  const [countryCode, setCountryCode] = useState("+91");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDemoList, setShowDemoList] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await authenticateCredentials(identifier, password);
    setLoading(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    if (isAdminRole(res.user.role)) {
      router.push("/admin");
    } else {
      router.push("/");
    }
  };

  const fillAccount = (id: string, pw: string, targetMode: "phone" | "email") => {
    setMode(targetMode);
    setIdentifier(id);
    setPassword(pw);
    setError("");
  };

  return (
    <div className="bg-[#1f1f1f] min-h-screen space-y-4 pb-8">
      <div className="zanthium-orange-gradient px-4 py-5 text-white">
        <h1 className="text-lg font-bold">Log In</h1>
        <p className="text-[11px] opacity-90 mt-1">
          Please Log in With Your Phone Number, Email, or User ID
        </p>
      </div>

      <div className="px-3 space-y-4">
        <div className="grid grid-cols-2 border-b border-white/10 bg-[#2e2e2e] rounded-t-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setMode("phone")}
            className={`py-2.5 text-xs font-bold border-b-2 ${
              mode === "phone"
                ? "border-[#ff9801] text-[#ff9801]"
                : "border-transparent text-slate-400"
            }`}
          >
            Login Your Phone
          </button>
          <button
            type="button"
            onClick={() => setMode("email")}
            className={`py-2.5 text-xs font-bold border-b-2 ${
              mode === "email"
                ? "border-[#ff9801] text-[#ff9801]"
                : "border-transparent text-slate-400"
            }`}
          >
            Email / Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 bg-[#2e2e2e] p-4 rounded-2xl shadow-sm text-white">
          <div>
            <label className="text-xs font-semibold text-slate-200 block mb-1">
              {mode === "phone" ? "Mobile Number or UID" : "Email"}
            </label>
            {mode === "phone" ? (
              <div className="flex gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="px-2 py-2.5 rounded-xl bg-[#3A3A3A] border border-white/10 text-xs font-semibold text-white max-w-[125px]"
                >
                  {countryCodes.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Phone or UID (e.g. 9000000001)"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#3A3A3A] border border-white/10 text-sm text-white placeholder:text-slate-400"
                />
              </div>
            ) : (
              <input
                type="email"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter email (e.g. user1@zayran.demo)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#3A3A3A] border border-white/10 text-sm text-white placeholder:text-slate-400"
              />
            )}
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-200 block mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#3A3A3A] border border-white/10 text-sm text-white placeholder:text-slate-400"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-300">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" defaultChecked className="accent-[#ff9801]" /> Remember password
            </label>
            <Link href="/admin" className="text-[#ff9801] font-semibold">
              Admin Console
            </Link>
          </div>
          {error && <div className="text-xs text-[#fd565c] text-center font-semibold">{error}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full zanthium-orange-gradient text-white font-bold text-sm shadow disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
          <Link
            href="/register"
            className="block text-center w-full py-2.5 rounded-full border border-[#ff9801] text-[#ff9801] font-bold text-sm"
          >
            You Have No account • Register
          </Link>
        </form>

        {/* Collapsible Demo Accounts Helper */}
        <div className="bg-[#2e2e2e] rounded-2xl shadow-sm border border-white/10 overflow-hidden text-white">
          <button
            type="button"
            onClick={() => setShowDemoList((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-white"
          >
            <span className="flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#ff9801]" />
              Demo Accounts (10 Users + Admin)
            </span>
            {showDemoList ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showDemoList && (
            <div className="px-3.5 pb-3.5 space-y-2 border-t border-white/10 pt-2.5 text-[11px]">
              <div className="font-bold text-slate-400 uppercase text-[10px]">Admin Accounts</div>
              {ADMIN_CREDENTIALS.map((adm) => (
                <button
                  key={adm.id}
                  type="button"
                  onClick={() => fillAccount(adm.email || adm.uid, adm.password, "email")}
                  className="w-full text-left p-2 rounded-xl bg-[#1f1f1f] text-white flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold">
                      {adm.displayName} ({adm.role})
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {adm.email} | {adm.password}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#ff9801] text-[10px] font-bold">
                    Fill
                  </span>
                </button>
              ))}

              <div className="font-bold text-slate-400 uppercase text-[10px] pt-1">
                10 Dummy Players (Tap to Fill)
              </div>
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {DUMMY_USERS.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => fillAccount(u.phone || u.uid, u.password, "phone")}
                    className="w-full text-left p-2 rounded-xl bg-[#3A3A3A] border border-white/10 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-white">
                        {u.displayName} ({u.uid}) • {u.status}
                      </div>
                      <div className="text-[10px] text-slate-300 font-mono">
                        {u.phone} | {u.password}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#1f1f1f] border border-[#ff9801]/40 text-[#ff9801] text-[10px] font-bold">
                      Fill
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
