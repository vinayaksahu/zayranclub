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
    <div className="space-y-4">
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 py-5 text-white">
        <h1 className="text-lg font-bold">Log in</h1>
        <p className="text-[11px] opacity-90 mt-1">
          Please log in with your phone number, email, or User ID
        </p>
      </div>

      <div className="grid grid-cols-2 border-b border-slate-200 bg-white rounded-t-xl">
        <button
          onClick={() => setMode("phone")}
          className={`py-2.5 text-xs font-bold border-b-2 ${
            mode === "phone" ? "border-[#f95959] text-[#f95959]" : "border-transparent text-slate-400"
          }`}
        >
          Phone / User ID
        </button>
        <button
          onClick={() => setMode("email")}
          className={`py-2.5 text-xs font-bold border-b-2 ${
            mode === "email" ? "border-[#f95959] text-[#f95959]" : "border-transparent text-slate-400"
          }`}
        >
          Email
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 bg-white p-4 rounded-2xl shadow-sm">
        <div>
          <label className="text-xs font-semibold text-slate-600 block mb-1">
            {mode === "phone" ? "Phone number or UID" : "Email"}
          </label>
          {mode === "phone" ? (
            <div className="flex gap-2">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="px-2 py-2.5 rounded-xl bg-[#f7f8ff] border border-slate-200 text-xs font-semibold text-[#1e2637] max-w-[125px]"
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
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#f7f8ff] border border-slate-200 text-sm"
              />
            </div>
          ) : (
            <input
              type="email"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter email (e.g. user1@zayran.demo)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f8ff] border border-slate-200 text-sm"
            />
          )}
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600 block mb-1">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f8ff] border border-slate-200 text-sm"
          />
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" className="accent-[#f95959]" /> Remember password
          </label>
          <Link href="/admin" className="text-[#f95959] font-semibold">
            Admin Console
          </Link>
        </div>
        {error && <div className="text-xs text-[#fb5b5b] text-center font-semibold">{error}</div>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-full daman-gradient text-white font-bold text-sm shadow disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Log in"}
        </button>
        <Link
          href="/register"
          className="block text-center w-full py-2.5 rounded-full border border-[#f95959] text-[#f95959] font-bold text-sm"
        >
          Register
        </Link>
      </form>

      {/* Collapsible Demo Accounts Helper */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowDemoList((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-[#1e2637]"
        >
          <span className="flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-[#f95959]" />
            Demo Accounts (10 Users + Admin)
          </span>
          {showDemoList ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showDemoList && (
          <div className="px-3.5 pb-3.5 space-y-2 border-t border-slate-100 pt-2.5 text-[11px]">
            <div className="font-bold text-slate-500 uppercase text-[10px]">Admin Accounts</div>
            {ADMIN_CREDENTIALS.map((adm) => (
              <button
                key={adm.id}
                type="button"
                onClick={() => fillAccount(adm.email || adm.uid, adm.password, "email")}
                className="w-full text-left p-2 rounded-xl bg-slate-900 text-white flex items-center justify-between"
              >
                <div>
                  <div className="font-bold">{adm.displayName} ({adm.role})</div>
                  <div className="text-[10px] text-slate-300 font-mono">
                    {adm.email} | {adm.password}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#f95959] text-[10px] font-bold">Fill</span>
              </button>
            ))}

            <div className="font-bold text-slate-500 uppercase text-[10px] pt-1">
              10 Dummy Players (Tap to Fill)
            </div>
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {DUMMY_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => fillAccount(u.phone || u.uid, u.password, "phone")}
                  className="w-full text-left p-2 rounded-xl bg-[#f7f8ff] border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-[#1e2637]">
                      {u.displayName} ({u.uid}) • {u.status}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {u.phone} | {u.password}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[#f95959] text-[10px] font-bold">
                    Fill
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
