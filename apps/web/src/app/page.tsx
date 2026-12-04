"use client";

import React from "react";
import Link from "next/link";
import { Volume2, Dices, Rocket, Spade, Bomb, Trophy, Flame, Crown } from "lucide-react";

const topCategories = [
  { name: "Popular", href: "/lobby", gradient: "from-sky-500/30 to-blue-700/40", icon: Crown },
  { name: "Lottery", href: "/games/big-small", gradient: "from-purple-500/30 to-fuchsia-700/40", icon: Dices },
];

const subCategories = [
  { name: "Casino", href: "/games/andar-bahar", gradient: "from-rose-500/30 to-pink-700/40", icon: Spade },
  { name: "Slots", href: "/lobby", gradient: "from-violet-500/30 to-indigo-700/40", icon: Trophy },
  { name: "Sports", href: "/lobby", gradient: "from-amber-500/30 to-orange-700/40", icon: Flame },
  { name: "Rummy", href: "/games/andar-bahar", gradient: "from-indigo-500/30 to-blue-700/40", icon: Spade },
  { name: "Mines", href: "/games/mines", gradient: "from-pink-500/30 to-rose-700/40", icon: Bomb },
  { name: "Original", href: "/games/crash", gradient: "from-cyan-500/30 to-sky-700/40", icon: Rocket },
];

export default function HomePage() {
  return (
    <div className="space-y-4">
      {/* Hero Banner */}
      <div className="rounded-2xl p-5 bg-gradient-to-r from-[#23190d] via-[#1a140c] to-[#12161f] border border-amber-500/30">
        <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
          Welcome Bonus • Demo Edition
        </div>
        <h1 className="text-xl font-extrabold gold-text mt-1">
          Best Games • Big Virtual Rewards
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Play Royal Big Small, Crash, Andar Bahar & Vault Mines.
        </p>
        <Link
          href="/games/crash"
          className="inline-block mt-3 px-4 py-1.5 rounded-full gold-gradient text-black text-xs font-bold"
        >
          Play Now
        </Link>
      </div>

      {/* Announcement Bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#12161f] border border-amber-500/15 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Volume2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate text-zinc-300">
            ZayranClub Demo Mode: Non-redeemable virtual credits only.
          </span>
        </div>
        <Link
          href="/notifications"
          className="px-2.5 py-1 rounded-full gold-gradient text-black font-bold text-[10px] shrink-0"
        >
          Detail
        </Link>
      </div>

      {/* 2-Column Top Categories */}
      <div className="grid grid-cols-2 gap-3">
        {topCategories.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.name}
              href={c.href}
              className={`p-4 rounded-2xl bg-gradient-to-br ${c.gradient} border border-white/10 flex items-center justify-between`}
            >
              <Icon className="w-7 h-7 text-amber-300" />
              <span className="font-bold text-sm text-white">{c.name}</span>
            </Link>
          );
        })}
      </div>

      {/* 3-Column Sub Categories */}
      <div className="grid grid-cols-3 gap-2.5">
        {subCategories.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.name}
              href={c.href}
              className={`p-3 rounded-2xl bg-gradient-to-br ${c.gradient} border border-white/10 flex flex-col justify-between h-20`}
            >
              <Icon className="w-5 h-5 text-amber-200" />
              <span className="font-bold text-xs text-white self-end">{c.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Platform Recommendations */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm font-bold text-amber-300">
            <Flame className="w-4 h-4" /> Platform recommendations
          </div>
          <Link
            href="/lobby"
            className="text-[11px] px-2.5 py-0.5 rounded-lg bg-[#12161f] border border-amber-500/20 text-zinc-300"
          >
            All 4 &gt;
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { slug: "big-small", name: "Royal Big Small", tag: "1.96x" },
            { slug: "crash", name: "Royal Ascent", tag: "1000x" },
            { slug: "andar-bahar", name: "Andar Bahar", tag: "Classic" },
            { slug: "mines", name: "Vault Mines", tag: "5×5" },
          ].map((g) => (
            <Link
              key={g.slug}
              href={`/games/${g.slug}`}
              className="p-3.5 rounded-2xl bg-[#12161f] border border-amber-500/20 hover:border-amber-400/50 transition"
            >
              <div className="text-[10px] text-amber-400 font-bold">{g.tag}</div>
              <div className="text-sm font-bold text-zinc-100 mt-0.5">{g.name}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
