"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [mode, setMode] = useState<"phone" | "email">("phone");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("Authenticated in Demo Mode!");
  };

  return (
    <div className="space-y-4">
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 py-5 text-white">
        <h1 className="text-lg font-bold">Log in</h1>
        <p className="text-[11px] opacity-90 mt-1">
          Please log in with your phone number or email
        </p>
      </div>

      <div className="grid grid-cols-2 border-b border-slate-200 bg-white rounded-t-xl">
        <button
          onClick={() => setMode("phone")}
          className={`py-2.5 text-xs font-bold border-b-2 ${
            mode === "phone" ? "border-[#f95959] text-[#f95959]" : "border-transparent text-slate-400"
          }`}
        >
          Phone Number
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
            {mode === "phone" ? "Phone number (+91 / +971)" : "Email"}
          </label>
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={mode === "phone" ? "Please enter the phone number" : "Enter email"}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f8ff] border border-slate-200 text-sm"
          />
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
          <Link href="/forgot-password" className="text-[#f95959]">
            Forgot password?
          </Link>
        </div>
        <button type="submit" className="w-full py-2.5 rounded-full daman-gradient text-white font-bold text-sm shadow">
          Log in
        </button>
        <Link
          href="/register"
          className="block text-center w-full py-2.5 rounded-full border border-[#f95959] text-[#f95959] font-bold text-sm"
        >
          Register
        </Link>
        {status && <div className="text-xs text-[#18b660] text-center font-semibold">{status}</div>}
      </form>
    </div>
  );
}
