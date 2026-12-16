"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { User, Wallet, History, ArrowDownToLine, ArrowUpFromLine, Crown, ShieldCheck } from "lucide-react";
import { ZayranUser, getSessionUser, isAdminRole } from "@/lib/zayran-store";

export default function ProfilePage() {
  const [user, setUser] = useState<ZayranUser | null>(null);

  useEffect(() => {
    const sync = () => setUser(getSessionUser());
    sync();
    window.addEventListener("zayran-auth-change", sync);
    window.addEventListener("zayran-store-change", sync);
    return () => {
      window.removeEventListener("zayran-auth-change", sync);
      window.removeEventListener("zayran-store-change", sync);
    };
  }, []);

  const displayName = user?.displayName || "MEMBERZAYRAN";
  const vipTier = user?.vipTier || "VIP2";
  const uid = user?.uid || "19247623";
  const balance = user?.balance ?? 10000;

  return (
    <div className="space-y-3">
      {/* Coral Gradient Account Header */}
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 pt-5 pb-12 text-white flex items-center gap-3.5 rounded-b-3xl">
        <div className="h-14 w-14 rounded-full bg-white/25 border-2 border-white flex items-center justify-center">
          <User className="w-7 h-7 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm">{displayName}</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-black">
              {vipTier}
            </span>
          </div>
          <div className="mt-1 inline-block px-2.5 py-0.5 rounded-full bg-[#ff9f43] text-[10px] font-semibold">
            UID | {uid}
          </div>
          <div className="text-[10px] opacity-85 mt-1">
            Status: {user?.status || "ACTIVE"}
          </div>
        </div>
      </div>

      {/* Floating Total Balance Card */}
      <div className="-mt-9 bg-white rounded-2xl p-4 shadow-md space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">Total balance</div>
            <div className="text-xl font-extrabold text-[#1e2637] tabular-nums">
              ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
          </div>
          <Link
            href="/wallet"
            className="px-4 py-1.5 rounded-full daman-gradient text-white text-xs font-bold shadow"
          >
            Enter wallet
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center text-[11px] text-slate-600">
          <Link href="/wallet" className="flex flex-col items-center gap-1">
            <Wallet className="w-6 h-6 text-[#f95959]" />
            <span>Wallet</span>
          </Link>
          <Link href="/wallet" className="flex flex-col items-center gap-1">
            <ArrowDownToLine className="w-6 h-6 text-[#ffa82e]" />
            <span>Deposit</span>
          </Link>
          <Link href="/wallet" className="flex flex-col items-center gap-1">
            <ArrowUpFromLine className="w-6 h-6 text-[#6da7f4]" />
            <span>Withdraw</span>
          </Link>
          <Link href="/rewards" className="flex flex-col items-center gap-1">
            <Crown className="w-6 h-6 text-[#18b660]" />
            <span>VIP</span>
          </Link>
        </div>
      </div>

      {isAdminRole(user?.role) && (
        <Link
          href="/admin"
          className="bg-slate-900 text-white rounded-2xl p-3.5 shadow-sm flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-xs font-bold">Open Admin Console</div>
              <div className="text-[10px] text-slate-300">Signed in as {user?.role}</div>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full daman-gradient text-[10px] font-bold">Enter</span>
        </Link>
      )}

      {/* Safe Card */}
      <div className="bg-white rounded-2xl p-3.5 shadow-sm flex items-center justify-between">
        <div>
          <div className="text-sm font-bold text-[#1e2637]">Safe</div>
          <div className="text-[11px] text-slate-400">
            Daily interest rate 0.1% (Demo Credits)
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#ffa82e] text-white text-xs font-bold">
          ₹0.00 &gt;
        </span>
      </div>

      {/* 2x2 Action Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { href: "/history", title: "Game History", sub: "My game history", icon: History },
          { href: "/wallet", title: "Transaction", sub: "My transaction history", icon: Wallet },
          { href: "/wallet", title: "Deposit", sub: "My deposit history", icon: ArrowDownToLine },
          { href: "/wallet", title: "Withdraw", sub: "My withdraw history", icon: ArrowUpFromLine },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              className="bg-white rounded-xl p-3.5 shadow-sm flex items-center gap-2.5"
            >
              <Icon className="w-7 h-7 text-[#f95959] shrink-0" />
              <div>
                <div className="text-xs font-bold text-[#1e2637]">{item.title}</div>
                <div className="text-[10px] text-slate-400">{item.sub}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
