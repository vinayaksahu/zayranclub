"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Volume2, X, Sparkles } from "lucide-react";
import { GameCircleThumb } from "@/components/DashboardIcons";
import { loadZayranStore } from "@/lib/zayran-store";

const HERO_SLIDES = [
  {
    badge: "WIN GO OFFICIAL ARENA",
    title: "30 Sec • 1 Min • 3 Min • 5 Min",
    sub: "Predict color, numbers 0–9, or Big/Small with instant settlement.",
    cta: "Play Win Go",
    href: "/games/big-small",
    grad: "from-[#ff9801] via-[#f97316] to-[#dc2626]",
  },
  {
    badge: "FIRST DEPOSIT REWARDS",
    title: "Up to 10% Extra Bonus Credits",
    sub: "Claim sandbox deposit tiers, daily check-in, and Invite Wheel spins.",
    cta: "View Activity",
    href: "/rewards",
    grad: "from-[#f59e0b] via-[#d97706] to-[#92400e]",
  },
  {
    badge: "VIP & AGENT PROMOTION",
    title: "Earn Multi-Level Rebates",
    sub: "Share your invitation code and track your Direct & Team subordinates.",
    cta: "Invite Friends",
    href: "/referrals",
    grad: "from-[#2563eb] via-[#4f46e5] to-[#7c3aed]",
  },
];

const HOME_GRID_TILES = [
  { name: "Lottery", href: "/games/big-small" },
  { name: "WinGo 1Min", href: "/games/big-small?mode=1" },
  { name: "K3", href: "/games/big-small?mode=3" },
  { name: "Chicken Road", href: "/games/chicken-road" },
  { name: "Lucky Jet", href: "/games/lucky-jet" },
  { name: "Tower Rush", href: "/games/tower-rush" },
  { name: "Aviator", href: "/games/aviator" },
  { name: "Vault Mines", href: "/games/mines" },
  { name: "Royal Crash", href: "/games/crash" },
  { name: "Royal Rummy", href: "/games/rummy" },
  { name: "Car Roulette", href: "/lobby" },
  { name: "Andar Bahar", href: "/games/andar-bahar" },
];

const POPULAR_GAMES = [
  { name: "Aviator", slug: "aviator", tag: "Crash", odds: 97.0, grad: "from-[#e50539] to-[#7f1d1d]" },
  { name: "Chicken Road", slug: "chicken-road", tag: "Arcade", odds: 97.0, grad: "from-[#f59e0b] to-[#b45309]" },
  { name: "Lucky Jet", slug: "lucky-jet", tag: "Crash", odds: 97.0, grad: "from-[#8b5cf6] to-[#4c1d95]" },
  { name: "Tower Rush", slug: "tower-rush", tag: "Arcade", odds: 97.0, grad: "from-[#0ea5e9] to-[#1e3a8a]" },
  { name: "Win Go 30s", slug: "big-small", tag: "WinGo", odds: 97.6, grad: "from-[#f97316] to-[#9a3412]" },
  { name: "Vault Mines", slug: "mines", tag: "Mines", odds: 96.8, grad: "from-[#6366f1] to-[#3730a3]" },
];

const WINNERS = [
  { user: "Mem***CRL", avatarBg: "from-rose-400 to-orange-400", game: "Win Go", amount: "₹1,136.00" },
  { user: "Mem***BRV", avatarBg: "from-sky-400 to-indigo-500", game: "Aviator", amount: "₹2,290.00" },
  { user: "Mem***YHZ", avatarBg: "from-emerald-400 to-teal-600", game: "Vault Mines", amount: "₹818.82" },
  { user: "Mem***DCP", avatarBg: "from-amber-400 to-rose-500", game: "Andar Bahar", amount: "₹533.00" },
];

export default function HomePage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [noRemind, setNoRemind] = useState(false);
  const [announcement, setAnnouncement] = useState(
    "Attention! ZayranClub is in Virtual-Credit Demo Mode."
  );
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

  useEffect(() => {
    const t = setInterval(() => setSlideIdx((s) => (s + 1) % HERO_SLIDES.length), 4200);
    return () => clearInterval(t);
  }, []);

  const closePopup = () => {
    if (noRemind) {
      localStorage.setItem("zayran_popup_hidden_today", "1");
    }
    setShowPopup(false);
  };

  const slide = HERO_SLIDES[slideIdx];

  return (
    <div className="bg-[#1f1f1f] min-h-screen px-3 py-3 space-y-4 text-white relative">
      {/* Entry Promo Popup */}
      {showPopup && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-[350px] bg-[#292929] rounded-2xl overflow-hidden shadow-2xl border border-white/10">
            <div className="zanthium-orange-gradient p-4 text-white text-center relative">
              <button
                type="button"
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
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#3A3A3A] text-xs"
                >
                  <div>
                    <div className="font-bold text-white">
                      First deposit ₹{t.deposit.toLocaleString("en-IN")}
                    </div>
                    <div className="text-[11px] text-[#ff9801] font-semibold">
                      Bonus + ₹{t.bonus.toFixed(2)}
                    </div>
                  </div>
                  <Link
                    href="/wallet?tab=deposit"
                    onClick={closePopup}
                    className="px-3 py-1 rounded-full zanthium-orange-gradient text-white font-bold text-[11px]"
                  >
                    {popupCfg.ctaText}
                  </Link>
                </div>
              ))}
            </div>
            <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs">
              <label className="flex items-center gap-1.5 text-slate-300">
                <input
                  type="checkbox"
                  checked={noRemind}
                  onChange={(e) => setNoRemind(e.target.checked)}
                  className="accent-[#ff9801]"
                />
                No more reminders today
              </label>
              <Link
                href="/rewards"
                onClick={closePopup}
                className="px-4 py-1.5 rounded-full zanthium-orange-gradient text-white font-bold text-xs"
              >
                Activity
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 1. Hero Banner Carousel (matching home.php swiper) */}
      <div
        className={`rounded-2xl p-4 bg-gradient-to-br ${slide.grad} text-white shadow-lg relative overflow-hidden`}
      >
        <div className="text-[10px] font-bold uppercase tracking-widest opacity-90">
          {slide.badge}
        </div>
        <h1 className="text-lg font-extrabold mt-1">{slide.title}</h1>
        <p className="text-xs opacity-90 mt-1 leading-relaxed">{slide.sub}</p>
        <div className="mt-3.5 flex items-center justify-between">
          <Link
            href={slide.href}
            className="px-4 py-1.5 rounded-full bg-white text-[#e67401] text-xs font-extrabold shadow"
          >
            {slide.cta}
          </Link>
          <div className="flex gap-1.5">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSlideIdx(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  slideIdx === idx ? "w-5 bg-white" : "w-1.5 bg-white/50"
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 2. Cream Notice Pill Bar (#fff7e6 matching home.php) */}
      <div className="bg-[#fff7e6] rounded-full px-3.5 py-2 flex items-center justify-between gap-2 text-xs shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          <Volume2 className="w-4 h-4 text-[#e67401] shrink-0" />
          <span className="truncate text-[#e67401] font-medium">{announcement}</span>
        </div>
        <Link
          href="/rewards"
          className="px-3 py-0.5 rounded-full zanthium-orange-gradient text-white font-bold text-[10px] shrink-0"
        >
          Detail
        </Link>
      </div>

      {/* 3. 4-Column Circular Game Icon Grid (12 Tiles matching home.php) */}
      <div className="grid grid-cols-4 gap-x-2 gap-y-4 pt-1">
        {HOME_GRID_TILES.map((tile, idx) => (
          <Link
            key={tile.name}
            href={tile.href}
            className="flex flex-col items-center gap-1.5 text-center active:scale-95 transition"
          >
            <GameCircleThumb index={idx} />
            <span className="text-[11px] font-medium text-white/95 leading-tight truncate w-full">
              {tile.name}
            </span>
          </Link>
        ))}
      </div>

      {/* 4. Popular 3-Column Section with Odds Progress Bars */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <span className="w-1 h-4 rounded-full bg-[#ff9801]" />
            <span>Popular</span>
          </div>
          <Link
            href="/lobby"
            className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#2e2e2e] text-slate-300 border border-white/10"
          >
            All &gt;
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {POPULAR_GAMES.map((g) => (
            <Link key={g.name} href={`/games/${g.slug}`} className="space-y-1.5 block">
              <div
                className={`h-24 rounded-xl p-2 bg-gradient-to-br ${g.grad} border border-[#ff9801]/60 shadow flex flex-col justify-between`}
              >
                <span className="self-end text-[9px] bg-black/35 px-1.5 py-0.5 rounded-full font-bold">
                  {g.tag}
                </span>
                <span className="text-xs font-extrabold leading-tight drop-shadow">{g.name}</span>
              </div>
              <div className="relative h-4 rounded bg-white overflow-hidden flex items-center justify-between px-1.5 text-[9px] font-bold">
                <div
                  className="absolute inset-y-0 left-0 bg-[#eb8a1f]"
                  style={{ width: `${g.odds}%` }}
                />
                <span className="relative z-10 text-white">odds of</span>
                <span className="relative z-10 text-[#111] tabular-nums">{g.odds.toFixed(2)}%</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 5. Winning Information Section (Dark #2e2e2e cards) */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <span className="w-1 h-4 rounded-full bg-[#ff9801]" />
          <span>Winning information</span>
        </div>

        <div className="space-y-2">
          {WINNERS.map((w, idx) => (
            <div
              key={idx}
              className="bg-[#2e2e2e] rounded-xl p-2.5 flex items-center justify-between text-xs shadow-sm"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${w.avatarBg} flex items-center justify-center font-bold text-white shadow`}
                >
                  {w.user.slice(0, 1)}
                </div>
                <div>
                  <div className="font-semibold text-white">{w.user}</div>
                  <div className="text-[10px] text-[#ff9801]">{w.game}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-white tabular-nums">Receive {w.amount}</div>
                <div className="text-[10px] text-slate-400">Winning amount</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Spin Wheel Quick Button (matching ezgif.gif wheel widget) */}
      <Link
        href="/rewards"
        title="Invite Spin Wheel"
        className="fixed bottom-24 right-4 z-30 w-12 h-12 rounded-full bg-gradient-to-br from-[#ffcf40] via-[#ff5252] to-[#ff9801] p-1 shadow-xl flex items-center justify-center border-2 border-white animate-bounce"
      >
        <Sparkles className="w-5 h-5 text-white" />
      </Link>
    </div>
  );
}
