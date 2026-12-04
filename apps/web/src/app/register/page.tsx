"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Smartphone, Lock, Gift, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [msg, setMsg] = useState("");

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMsg("Passwords do not match!");
      return;
    }
    if (!agreed) {
      setMsg("Please agree to the Privacy Agreement.");
      return;
    }
    setMsg(`Account ${countryCode} ${phone} registered with 10,000.00 ZC demo credits!`);
  };

  return (
    <div className="space-y-4">
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 py-5 text-white">
        <h1 className="text-lg font-bold">Register</h1>
        <p className="text-[11px] opacity-90 mt-0.5">
          Please register by phone number
        </p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4 px-1">
        {/* Phone number */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1e2637]">
            <Smartphone className="w-4 h-4 text-[#f95959]" /> Phone number
          </label>
          <div className="flex gap-2">
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="px-2.5 py-2.5 rounded-xl bg-white text-xs font-semibold text-[#1e2637] shadow-sm border border-slate-100"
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
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white text-xs text-[#1e2637] shadow-sm border border-slate-100"
            />
          </div>
        </div>

        {/* Set password */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1e2637]">
            <Lock className="w-4 h-4 text-[#f95959]" /> Set password
          </label>
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Set password"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white text-xs text-[#1e2637] shadow-sm border border-slate-100 pr-10"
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
          <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1e2637]">
            <Lock className="w-4 h-4 text-[#f95959]" /> Confirm password
          </label>
          <div className="relative">
            <input
              type={showConfirmPw ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white text-xs text-[#1e2637] shadow-sm border border-slate-100 pr-10"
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
          <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1e2637]">
            <Gift className="w-4 h-4 text-[#f95959]" /> Invite code
          </label>
          <input
            type="text"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="Optional"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white text-xs text-[#1e2637] shadow-sm border border-slate-100"
          />
        </div>

        {/* Privacy Agreement */}
        <label className="flex items-center gap-2 text-[11px] text-slate-500">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="accent-[#f95959] w-4 h-4 rounded-full"
          />
          <span>
            I have read and agree{" "}
            <Link href="/privacy-agreement" className="text-[#f95959] underline">
              【Privacy Agreement】
            </Link>
          </span>
        </label>

        <button
          type="submit"
          className="w-full py-3 rounded-full daman-gradient text-white font-bold text-sm shadow-md"
        >
          Register
        </button>

        <Link
          href="/login"
          className="block text-center w-full py-2.5 rounded-full border border-[#f95959] text-[#f95959] font-semibold text-xs bg-white"
        >
          I have an account <span className="font-bold">Login</span>
        </Link>

        {msg && (
          <div className="text-xs text-center font-semibold text-[#18b660]">{msg}</div>
        )}
      </form>
    </div>
  );
}
