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
    setStatus("Authenticated in Demo Mode. Redirecting to Lobby...");
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 rounded-2xl bg-[#12161f] border border-amber-500/25 space-y-6">
      <div>
        <h1 className="text-2xl font-bold gold-text">Sign In to ZayranClub</h1>
        <p className="text-xs text-zinc-400 mt-1">
          Log in with your phone number or email address
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#090b0f]">
        <button
          onClick={() => setMode("phone")}
          className={`py-2 rounded-lg text-xs font-semibold ${
            mode === "phone" ? "gold-gradient text-black" : "text-zinc-400"
          }`}
        >
          Phone Number
        </button>
        <button
          onClick={() => setMode("email")}
          className={`py-2 rounded-lg text-xs font-semibold ${
            mode === "email" ? "gold-gradient text-black" : "text-zinc-400"
          }`}
        >
          Email
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs text-zinc-400 block mb-1">
            {mode === "phone" ? "Phone Number (+971 / +91)" : "Email Address"}
          </label>
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={mode === "phone" ? "+971 50 000 0000" : "player@zayranclub.ae"}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b0f] border border-amber-500/25 text-sm"
          />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b0f] border border-amber-500/25 text-sm"
          />
        </div>
        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-zinc-400">
            <input type="checkbox" className="accent-amber-400" /> Remember password
          </label>
          <Link href="/forgot-password" className="text-amber-300 hover:underline">
            Forgot password?
          </Link>
        </div>
        <button type="submit" className="w-full py-2.5 rounded-xl gold-gradient text-black font-bold text-sm">
          Log In
        </button>
      </form>

      {status && <div className="text-xs text-emerald-400 text-center">{status}</div>}

      <div className="text-center text-xs text-zinc-400">
        New to ZayranClub?{" "}
        <Link href="/register" className="text-amber-300 font-semibold hover:underline">
          Register Account
        </Link>
      </div>
    </div>
  );
}
