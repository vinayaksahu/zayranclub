"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Volume2, Dices, Rocket, Spade, Bomb, Trophy, ArrowRight } from "lucide-react";

const categories = ["All", "Lottery", "Crash", "Cards", "Mines"] as const;

const games = [
  {
    slug: "big-small",
    category: "Lottery",
    name: "Royal Big Small",
    subtitle: "3-Dice Prediction • 1.96x",
    icon: Dices,
    badge: "HOT",
  },
  {
    slug: "crash",
    category: "Crash",
    name: "Royal Ascent",
    subtitle: "Live Multiplier • Up to 1000x",
    icon: Rocket,
    badge: "LIVE",
  },
  {
    slug: "andar-bahar",
    category: "Cards",
    name: "Dubai Andar Bahar",
    subtitle: "52-Card CSPRNG Deal",
    icon: Spade,
    badge: "POPULAR",
  },
  {
    slug: "mines",
    category: "Mines",
    name: "Vault Mines",
    subtitle: "5×5 Grid • Progressive",
    icon: Bomb,
    badge: "NEW",
  },
];

const liveWinners = [
  { user: "Mem***842", game: "Royal Ascent", amount: "+2,450.00 ZC" },
  { user: "Mem***119", game: "Royal Big Small", amount: "+980.00 ZC" },
  { user: "Mem***503", game: "Vault Mines", amount: "+1,620.00 ZC" },
  { user: "Mem***774", game: "Dubai Andar Bahar", amount: "+760.00 ZC" },
];

export default function HomePage() {
  const [activeCat, setActiveCat] = useState<(typeof categories)[number]>("All");

  const filtered = activeCat === "All" ? games : games.filter((g) => g.category === activeCat);

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <section className="rounded-2xl p-6 bg-gradient-to-r from-[#1b202c] via-[#141822] to-[#0f131b] border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-semibold mb-2">
            DUBAI VIP DEMO EDITION
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold gold-text">
            ZayranClub Royal Arena
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-lg">
            Provably fair virtual-credit gaming. Instant demo settlement, referral rewards, and
            USDT TRC20/BEP20 sandbox architecture.
          </p>
        </div>
        <div className="flex gap-2.5 shrink-0">
          <Link
            href="/wallet"
            className="px-4 py-2 rounded-xl gold-gradient text-black font-bold text-xs"
          >
            Deposit / Wallet
          </Link>
          <Link
            href="/lobby"
            className="px-4 py-2 rounded-xl bg-[#171c28] border border-amber-500/30 text-amber-300 font-semibold text-xs"
          >
            Full Lobby
          </Link>
        </div>
      </section>

      {/* Announcement Marquee */}
      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#12161f] border border-amber-500/15 text-xs text-amber-200/90">
        <Volume2 className="w-4 h-4 text-amber-400 shrink-0" />
        <span className="truncate">
          Notice: ZayranClub is currently running in Virtual-Credit Demo Mode. All games use
          cryptographically secure server-side RNG.
        </span>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCat(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition ${
              activeCat === cat
                ? "gold-gradient text-black font-bold"
                : "bg-[#12161f] border border-amber-500/15 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Game Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((g) => {
          const Icon = g.icon;
          return (
            <Link
              key={g.slug}
              href={`/games/${g.slug}`}
              className="group p-5 rounded-2xl bg-[#12161f] border border-amber-500/20 hover:border-amber-400/60 transition flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  <Icon className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-base group-hover:text-amber-300 transition">
                      {g.name}
                    </h2>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                      {g.badge}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">{g.subtitle}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-amber-300 group-hover:translate-x-1 transition" />
            </Link>
          );
        })}
      </section>

      {/* Winning Information */}
      <section className="p-5 rounded-2xl bg-[#12161f] border border-amber-500/15 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
          <Trophy className="w-4 h-4" /> Winning Information
        </div>
        <div className="space-y-2">
          {liveWinners.map((w, i) => (
            <div
              key={i}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#090b0f] border border-white/5 text-xs"
            >
              <span className="text-zinc-300 font-medium">{w.user}</span>
              <span className="text-zinc-400">{w.game}</span>
              <span className="text-emerald-400 font-bold">{w.amount}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
