"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Smartphone, Lock, Gift, Eye, EyeOff } from "lucide-react";
import {
  ZayranUser,
  loadZayranStore,
  saveZayranStore,
  setSessionUser,
  tryApiFetch,
} from "@/lib/zayran-store";

export default function RegisterPage() {
  const router = useRouter();
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [msg, setMsg] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const store = loadZayranStore();
    if (!store.platform.allowRegistrations) {
      setMsg("New registrations are currently paused by admin.");
      return;
    }
    if (store.platform.requireInviteCode && !inviteCode.trim()) {
      setMsg("An invite code is required to register.");
      return;
    }
    if (password.length < 6) {
      setMsg("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setMsg("Passwords do not match!");
      return;
    }
    if (!agreed) {
      setMsg("Please agree to the Privacy Agreement.");
      return;
    }

    const cleanPhone = phone.trim();
    if (store.users.some((u) => u.phone === cleanPhone)) {
      setMsg("Phone number already registered.");
      return;
    }

    const uid = `ZC${1011 + store.users.length}`;
    const bonus = store.platform.defaultWelcomeBonus;
    const newUser: ZayranUser = {
      id: `usr-${Date.now()}`,
      uid,
      phone: cleanPhone,
      email: null,
      password,
      displayName: `MEMBER${cleanPhone.slice(-4)}`,
      role: "PLAYER",
      vipTier: "VIP0",
      country: countryCode === "+971" ? "AE" : "IN",
      status: "ACTIVE",
      balance: bonus,
      locked: 0,
      referralCode: `ZAY${uid}`,
      twoFactorEnabled: false,
      totalWager: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      referralsCount: 0,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    saveZayranStore({ ...store, users: [newUser, ...store.users] });
    setSessionUser(newUser);

    await tryApiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        phone: cleanPhone,
        password,
        referralCode: inviteCode.trim() || undefined,
      }),
    });

    setMsg(`Account ${countryCode} ${cleanPhone} registered with ₹${bonus.toLocaleString("en-IN")} ZC!`);
    setTimeout(() => router.push("/"), 800);
  };

  return (
    <div className="bg-[#1f1f1f] min-h-screen space-y-4 pb-8 text-white">
      <div className="zanthium-orange-gradient px-4 py-5 text-white">
        <h1 className="text-lg font-bold">Register</h1>
        <p className="text-[11px] opacity-90 mt-0.5">
          Please register by phone number
        </p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4 px-3">
        {/* Phone number */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Smartphone className="w-4 h-4 text-[#ff9801]" /> Phone number
          </label>
          <div className="flex gap-2">
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="px-2.5 py-2.5 rounded-xl bg-[#2e2e2e] text-xs font-semibold text-white border border-white/10"
            >
              <option value="+91">+91</option>
              <option value="+971">+971</option>
              <option value="+1">+1</option>
              <option value="+44">+44</option>
            </select>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Please enter the phone number"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#2e2e2e] text-xs text-white placeholder:text-slate-400 border border-white/10"
            />
          </div>
        </div>

        {/* Set password */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Lock className="w-4 h-4 text-[#ff9801]" /> Set password
          </label>
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Set password"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#2e2e2e] text-xs text-white placeholder:text-slate-400 border border-white/10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-2.5 text-slate-400"
            >
              {showPw ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Confirm password */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Lock className="w-4 h-4 text-[#ff9801]" /> Confirm password
          </label>
          <div className="relative">
            <input
              type={showConfirmPw ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#2e2e2e] text-xs text-white placeholder:text-slate-400 border border-white/10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPw((v) => !v)}
              className="absolute right-3 top-2.5 text-slate-400"
            >
              {showConfirmPw ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Invite code */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Gift className="w-4 h-4 text-[#ff9801]" /> Invite code
          </label>
          <input
            type="text"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="Optional"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#2e2e2e] text-xs text-white placeholder:text-slate-400 border border-white/10"
          />
        </div>

        {/* Privacy Agreement */}
        <label className="flex items-center gap-2 text-[11px] text-slate-300">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="accent-[#ff9801] w-4 h-4 rounded-full"
          />
          <span>
            I have read and agree{" "}
            <Link href="/privacy-agreement" className="text-[#ff9801] underline">
              【Privacy Agreement】
            </Link>
          </span>
        </label>

        <button
          type="submit"
          className="w-full py-3 rounded-full zanthium-orange-gradient text-white font-bold text-sm shadow-md"
        >
          Register
        </button>

        <Link
          href="/login"
          className="block text-center w-full py-2.5 rounded-full border border-[#ff9801] text-[#ff9801] font-semibold text-xs bg-[#2e2e2e]"
        >
          I have an account <span className="font-bold">Login</span>
        </Link>

        {msg && (
          <div className="text-xs text-center font-semibold text-[#40ad72]">{msg}</div>
        )}
      </form>
    </div>
  );
}
