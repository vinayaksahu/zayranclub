"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { loadZayranStore } from "@/lib/zayran-store";
import {
  Volume2,
  Dices,
  Rocket,
  Spade,
  Bomb,
  Trophy,
  Flame,
  Crown,
  Sparkles,
  Headphones,
  BookOpen,
  Info,
} from "lucide-react";

const topCategories = [
  { name: "Popular", href: "/lobby", gradient: "from-[#4facfe] to-[#00f2fe]", icon: Crown },
  { name: "Lottery", href: "/games/big-small", gradient: "from-[#c471f5] to-[#fa71cd]", icon: Dices },
];

const subCategories = [
  { name: "Casino", href: "/games/andar-bahar", gradient: "from-[#ff758c] to-[#ff7eb3]", icon: Spade },
  { name: "Slots", href: "/lobby", gradient: "from-[#a18cd1] to-[#fbc2eb]", icon: Trophy },
  { name: "Sports", href: "/lobby", gradient: "from-[#f6d365] to-[#fda085]", icon: Flame },
  { name: "Rummy", href: "/games/rummy", gradient: "from-[#667eea] to-[#764ba2]", icon: Spade },
  { name: "Mines", href: "/games/mines", gradient: "from-[#ff9a9e] to-[#fecfef]", icon: Bomb },
  { name: "Original", href: "/games/crash", gradient: "from-[#43e97b] to-[#38f9d7]", icon: Rocket },
];

const platformRecs = [
  { slug: "big-small", name: "Win Go 30s", rtp: "97.6%", color: "from-emerald-500 to-teal-600" },
  { slug: "crash", name: "Royal Ascent", rtp: "97.0%", color: "from-rose-500 to-orange-500" },
  { slug: "mines", name: "Vault Mines", rtp: "97.0%", color: "from-indigo-500 to-purple-600" },
  { slug: "andar-bahar", name: "Andar Bahar", rtp: "96.5%", color: "from-amber-500 to-red-500" },
  { slug: "big-small", name: "K3 Lotre", rtp: "97.2%", color: "from-sky-500 to-blue-600" },
  { slug: "big-small", name: "5D Lotre", rtp: "97.1%", color: "from-fuchsia-500 to-pink-600" },
];

const winners = [
  { user: "Mem***842", game: "Win Go", amount: "₹2,450.00" },
  { user: "Mem***119", game: "Royal Ascent", amount: "₹1,980.00" },
  { user: "Mem***503", game: "Vault Mines", amount: "₹1,620.00" },
  { user: "Mem***774", game: "Andar Bahar", amount: "₹960.00" },
];

export default function HomePage() {
  const [showPopup, setShowPopup] = useState(false);
  const [noRemind, setNoRemind] = useState(false);
  const [announcement, setAnnouncement] = useState("Attention! ZayranClub is in Virtual-Credit Demo Mode.");
  const [popupCfg, setPopupCfg] = useState({
    enabled: true,
    title: "Extra First Deposit Bonus",
    subtitle: "Welcome to ZayranClub Demo! Claim bonus tiers on your virtual wallet.",
    ctaText: "Deposit",
    tiers: [
      { deposit: 200, bonus: 20 },
      { deposit: 500, bonus: 50 },
      { deposit: 1000, bonus: 100 },
      { deposit: 5000, bonus: 500 },
    ],
  });

  useEffect(() => {
    try {
      const store = loadZayranStore();
      setAnnouncement(store.platform.marqueeAnnouncement);
      const saved = localStorage.getItem("zayran_popup_settings");
      const cfg = saved ? { ...store.popup, ...JSON.parse(saved) } : store.popup;
      setPopupCfg(cfg);
      const hiddenToday = localStorage.getItem("zayran_popup_hidden_today") === "1";
      if (cfg.enabled && !hiddenToday) {
        setShowPopup(true);
      }
    } catch {
      setShowPopup(true);
    }
  }, []);

  const closePopup = () => {
    if (noRemind) {
      localStorage.setItem("zayran_popup_hidden_today", "1");
    }
    setShowPopup(false);
  };

  return (
    <div className="space-y-4">
      {/* Login / Dashboard Entry Popup (Admin Configurable) */}
      {showPopup && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] bg-white rounded-3xl overflow-hidden shadow-2xl">
            <div className="daman-gradient p-4 text-white text-center relative">
              <button
                onClick={closePopup}
                className="absolute right-3 top-3 p-1 rounded-full bg-white/20 text-white"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="text-base font-extrabold">{popupCfg.title}</div>
              <div className="text-[11px] opacity-90 mt-0.5">{popupCfg.subtitle}</div>
            </div>
            <div className="p-3.5 space-y-2 max-h-64 overflow-y-auto">
              {(popupCfg.tiers || []).map((t, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#f7f8ff] border border-slate-100 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#1e2637]">First deposit ₹{t.deposit.toLocaleString("en-IN")}</div>
                    <div className="text-[11px] text-[#f95959] font-semibold">Bonus + ₹{t.bonus.toFixed(2)}</div>
                  </div>
                  <Link
                    href="/wallet"
                    onClick={closePopup}
                    className="px-3 py-1 rounded-full daman-gradient text-white font-bold text-[11px]"
                  >
                    {popupCfg.ctaText}
                  </Link>
                </div>
              ))}
            </div>
            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <label className="flex items-center gap-1.5 text-slate-500">
                <input
                  type="checkbox"
                  checked={noRemind}
                  onChange={(e) => setNoRemind(e.target.checked)}
                  className="accent-[#f95959]"
                />
                No more reminders today
              </label>
              <Link
                href="/rewards"
                onClick={closePopup}
                className="px-4 py-1.5 rounded-full daman-gradient text-white font-bold text-xs"
              >
                Activity
              </Link>
            </div>
          </div>
        </div>
      )}
      {/* 1. Promo Banner Carousel */}
      <div className="rounded-2xl p-4 daman-gradient text-white shadow-md relative overflow-hidden">
        <div className="text-[10px] font-bold uppercase tracking-widest opacity-90">
          WELCOME BONUS • DEMO EDITION
        </div>
        <h1 className="text-xl font-extrabold mt-0.5">Best Games • Big Rewards</h1>
        <p className="text-xs opacity-90 mt-1">
          Play WinGo 30sec, Royal Ascent Crash, Andar Bahar &amp; Vault Mines.
        </p>
        <div className="mt-3 flex items-center justify-between">
          <Link
            href="/games/big-small"
            className="px-4 py-1.5 rounded-full bg-white text-[#f95959] text-xs font-bold shadow"
          >
            Play Now
          </Link>
          <div className="flex gap-1">
            <span className="w-4 h-1.5 rounded-full bg-white" />
            <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
            <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
          </div>
        </div>
      </div>

      {/* 2. Announcement Bar */}
      <div className="bg-white rounded-full px-3 py-2 flex items-center justify-between gap-2 text-xs shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          <Volume2 className="w-4 h-4 text-[#f95959] shrink-0" />
          <span className="truncate text-slate-600">{announcement}</span>
        </div>
        <Link
          href="/notifications"
          className="px-3 py-1 rounded-full daman-gradient text-white font-bold text-[10px] shrink-0"
        >
          Detail
        </Link>
      </div>

      {/* 3. 8-Tile Category Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {topCategories.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.name}
              href={c.href}
              className={`p-3.5 rounded-2xl bg-gradient-to-br ${c.gradient} text-white shadow-sm flex items-center justify-between`}
            >
              <Icon className="w-8 h-8 opacity-95" />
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
              <Icon className="w-6 h-6 opacity-95" />
              <span className="font-bold text-xs self-end">{c.name}</span>
            </Link>
          );
        })}
      </div>

      {/* 4. Platform Recommendations (All 6) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[#1e2637]">
            <Flame className="w-4 h-4 text-[#f95959]" /> Platform recommendation
          </div>
          <Link
            href="/lobby"
            className="text-[11px] px-2.5 py-0.5 rounded-md border border-slate-200 bg-white text-slate-500"
          >
            All 6 &gt;
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {platformRecs.map((g, idx) => (
            <Link
              key={idx}
              href={`/games/${g.slug}`}
              className={`rounded-2xl p-2.5 bg-gradient-to-br ${g.color} text-white shadow-sm flex flex-col justify-between h-24`}
            >
              <span className="self-end text-[9px] bg-black/25 px-1.5 py-0.5 rounded-full font-semibold">
                RTP {g.rtp}
              </span>
              <span className="text-xs font-extrabold leading-tight">{g.name}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* 5. Dragon Assistant Banner */}
      <div className="bg-white rounded-2xl p-3 shadow-sm flex items-center justify-between border border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl daman-gradient flex items-center justify-center text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#1e2637]">Win Go Dragon Assistant</div>
            <div className="text-[10px] text-slate-400">Live streak &amp; trend helper</div>
          </div>
        </div>
        <Link
          href="/games/big-small"
          className="px-3.5 py-1 rounded-full daman-gradient text-white text-xs font-bold"
        >
          Enter
        </Link>
      </div>

      {/* 6. Winning Information */}
      <div className="space-y-2">
        <div className="text-sm font-bold text-[#1e2637] border-l-4 border-[#f95959] pl-2">
          Winning information
        </div>
        <div className="space-y-2">
          {winners.map((w, i) => (
            <div
              key={i}
              className="bg-white rounded-xl p-2.5 shadow-sm flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#f7f8ff] border border-slate-200 flex items-center justify-center font-bold text-[#f95959]">
                  M
                </div>
                <span className="font-semibold text-slate-700">{w.user}</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-[#1e2637]">Receive {w.amount}</div>
                <div className="text-[10px] text-slate-400">{w.game}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7. Today's Earnings Chart (Top 3 Podium) */}
      <div className="space-y-2">
        <div className="text-sm font-bold text-[#1e2637] border-l-4 border-[#f95959] pl-2">
          Today&apos;s earnings chart
        </div>
        <div className="grid grid-cols-3 gap-2 items-end pt-3">
          <div className="bg-white rounded-2xl p-2.5 text-center shadow-sm border border-slate-100">
            <div className="text-[10px] font-bold text-slate-400">NO.2</div>
            <div className="text-xs font-bold text-[#1e2637] mt-1">Mem***291</div>
            <div className="mt-1 px-2 py-0.5 rounded-full bg-slate-100 text-[#f95959] text-[10px] font-bold">
              ₹18,400
            </div>
          </div>
          <div className="bg-gradient-to-b from-[#ff9a8e] to-[#f95959] text-white rounded-2xl p-3 text-center shadow-md -mt-2">
            <div className="text-[10px] font-extrabold">NO.1</div>
            <div className="text-xs font-bold mt-1">Mem***842</div>
            <div className="mt-1 px-2 py-0.5 rounded-full bg-white text-[#f95959] text-[10px] font-extrabold">
              ₹42,950
            </div>
          </div>
          <div className="bg-white rounded-2xl p-2.5 text-center shadow-sm border border-slate-100">
            <div className="text-[10px] font-bold text-amber-600">NO.3</div>
            <div className="text-xs font-bold text-[#1e2637] mt-1">Mem***503</div>
            <div className="mt-1 px-2 py-0.5 rounded-full bg-slate-100 text-[#f95959] text-[10px] font-bold">
              ₹12,110
            </div>
          </div>
        </div>
      </div>

      {/* 8. Footer */}
      <div className="bg-white rounded-2xl p-4 text-center space-y-3 shadow-sm">
        <div className="flex items-center justify-center gap-2">
          <span className="px-2 py-0.5 rounded-full border border-[#f95959] text-[#f95959] text-[10px] font-bold">
            18+
          </span>
          <span className="text-xs font-bold text-[#1e2637]">ZayranClub Demo Platform</span>
        </div>
        <div className="flex justify-center gap-4 text-[11px] text-slate-500">
          <Link href="/support" className="flex items-center gap-1">
            <Headphones className="w-3.5 h-3.5 text-[#f95959]" /> 24/7 Support
          </Link>
          <Link href="/history" className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-[#f95959]" /> Guide
          </Link>
          <Link href="/admin" className="flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-[#f95959]" /> Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
