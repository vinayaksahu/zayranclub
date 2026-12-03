"use client";
import React, { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [msg, setMsg] = useState("");
  return (
    <div className="max-w-md mx-auto mt-8 p-6 rounded-2xl bg-[#12161f] border border-amber-500/25 space-y-4">
      <h1 className="text-2xl font-bold gold-text">Create ZayranClub Account</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setMsg("Demo account created with 10,000.00 ZC virtual credits.");
        }}
        className="space-y-3"
      >
        <input
          type="text"
          required
          placeholder="Phone or Email"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b0f] border border-amber-500/25 text-sm"
        />
        <input
          type="password"
          required
          placeholder="Password"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b0f] border border-amber-500/25 text-sm"
        />
        <input
          type="text"
          placeholder="Referral Code (Optional)"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b0f] border border-amber-500/25 text-sm"
        />
        <button type="submit" className="w-full py-2.5 rounded-xl gold-gradient text-black font-bold text-sm">
          Register
        </button>
      </form>
      {msg && <div className="text-xs text-emerald-400">{msg}</div>}
      <div className="text-xs text-center text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="text-amber-300 hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}
