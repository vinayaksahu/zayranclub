"use client";

import React from "react";
import Link from "next/link";
import { Volume2, Dices, Rocket, Spade, Bomb, Trophy, Flame, Crown } from "lucide-react";

const topCategories = [
  { name: "Popular", href: "/lobby", gradient: "from-sky-400 to-blue-500", icon: Crown },
  { name: "Lottery", href: "/games/big-small", gradient: "from-fuchsia-400 to-purple-500", icon: Dices },
];

const subCategories = [
  { name: "Casino", href: "/games/andar-bahar", gradient: "from-rose-400 to-pink-500", icon: Spade },
  { name: "Slots", href: "/lobby", gradient: "from-violet-400 to-indigo-500", icon: Trophy },
  { name: "Sports", href: "/lobby", gradient: "from-amber-400 to-orange-500", icon: Flame },
  { name: "Rummy", href: "/games/andar-bahar", gradient: "from-indigo-400 to-blue-500", icon: Spade },
  { name: "Mines", href: "/games/mines", gradient: "from-pink-400 to-rose-500", icon: Bomb },
  { name: "Original", href: "/games/crash", gradient: "from-cyan-400 to-sky-500", icon: Rocket },
];

export default function HomePage() {
  return (
    <div className="space-y-3.5">
      {/* Hero Banner */}
      <div className="rounded-2xl p-4 daman-gradient text-white shadow-md">
        <div className="text-[10px] font-bold uppercase tracking-widest opacity-90">
          WELCOME BONUS • DEMO EDITION
        </div>
        <h1 className="text-xl font-extrabold mt-0.5">Best Games • Big Rewards</h1>
        <p className="text-xs opacity-90 mt-1">
          Play WinGo 30sec, Royal Ascent Crash, Andar Bahar & Vault Mines.
        </p>
        <Link
          href="/games/big-small"
          className="inline-block mt-3 px-4 py-1.5 rounded-full bg-white text-[#f95959] text-xs font-bold shadow"
        >
          Play Now
        </Link>
      </div>

      {/* Notice Bar */}
      <div className="bg-white rounded-full px-3 py-2 flex items-center justify-between gap-2 text-xs shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          <Volume2 className="w-4 h-4 text-[#f95959] shrink-0" />
          <span className="truncate text-slate-600">
            ZayranClub Demo Mode: Virtual credits only.
          </span>
        </div>
        <Link
          href="/notifications"
          className="px-3 py-1 rounded-full daman-gradient text-white font-bold text-[10px] shrink-0"
        >
          Detail
        </Link>
      </div>

      {/* 2-Col + 3-Col Colorful Category Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {topCategories.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.name}
              href={c.href}
              className={`p-3.5 rounded-2xl bg-gradient-to-br ${c.gradient} text-white shadow-sm flex items-center justify-between`}
            >
              <Icon className="w-8 h-8 opacity-90" />
              <span className="font-bold text-sm">{c.name}</span>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {subCategories.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.name}
              href={c.href}
              className={`p-3 rounded-2xl bg-gradient-to-br ${c.gradient} text-white shadow-sm flex flex-col justify-between h-20`}
            >
              <Icon className="w-6 h-6 opacity-90" />
              <span className="font-bold text-xs self-end">{c.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Platform Recommendations */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[#1e2637]">
            <Flame className="w-4 h-4 text-[#f95959]" /> Platform recommendations
          </div>
          <Link
            href="/lobby"
            className="text-[11px] px-2.5 py-0.5 rounded-md border border-slate-200 bg-white text-slate-500"
          >
            All 4 &gt;
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[
            { slug: "big-small", name: "Win Go 30sec", rtp: "97.6%" },
            { slug: "crash", name: "Royal Ascent", rtp: "97.0%" },
            { slug: "andar-bahar", name: "Andar Bahar", rtp: "96.5%" },
            { slug: "mines", name: "Vault Mines", rtp: "97.0%" },
          ].map((g) => (
            <Link
              key={g.slug}
              href={`/games/${g.slug}`}
              className="p-3.5 rounded-2xl bg-white border border-slate-100 shadow-sm hover:border-[#f95959]/40 transition"
            >
              <div className="text-[10px] font-bold text-[#f95959]">RTP {g.rtp}</div>
              <div className="text-sm font-bold text-[#1e2637] mt-0.5">{g.name}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
