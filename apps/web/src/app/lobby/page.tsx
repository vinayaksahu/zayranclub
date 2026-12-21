"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Gamepad2, Dices, Rocket, Spade, Bomb, Trophy, Plane, Footprints, Zap, Building2 } from "lucide-react";
import { INITIAL_GAMES, ManagedGame, loadZayranStore } from "@/lib/zayran-store";

function iconFor(type: string) {
  if (type === "AVIATOR") return Plane;
  if (type === "CHICKEN_ROAD") return Footprints;
  if (type === "LUCKY_JET") return Zap;
  if (type === "TOWER_RUSH") return Building2;
  if (type === "CRASH") return Rocket;
  if (type === "ANDAR_BAHAR") return Spade;
  if (type === "MINES") return Bomb;
  if (type === "RUMMY") return Trophy;
  return Dices;
}

export default function LobbyPage() {
  const [games, setGames] = useState<ManagedGame[]>(INITIAL_GAMES);

  useEffect(() => {
    const sync = () => setGames(loadZayranStore().games);
    sync();
    window.addEventListener("zayran-store-change", sync);
    return () => window.removeEventListener("zayran-store-change", sync);
  }, []);

  return (
    <div className="bg-[#1f1f1f] min-h-screen space-y-3.5 pb-8">
      <div className="zanthium-orange-gradient px-4 py-5 text-white rounded-b-3xl">
        <div className="flex items-center gap-2 text-lg font-extrabold">
          <Gamepad2 className="w-5 h-5" /> Gaming Lobby
        </div>
        <p className="text-[11px] opacity-90 mt-0.5">
          All rooms synced with Admin Games Management &amp; RTP limits
        </p>
      </div>

      <div className="px-3 grid grid-cols-1 gap-2.5">
        {games.map((g) => {
          const Icon = iconFor(g.type);
          return (
            <Link
              key={g.id}
              href={g.isActive ? `/games/${g.slug}` : "#"}
              onClick={(e) => {
                if (!g.isActive) e.preventDefault();
              }}
              className={`bg-[#2e2e2e] rounded-2xl p-4 shadow-sm border flex items-center justify-between gap-3 transition ${
                g.isActive
                  ? "border-white/10 hover:border-[#ff9801]/60"
                  : "border-white/5 opacity-55 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl zanthium-orange-gradient text-white flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-white truncate">{g.name}</div>
                  <div className="text-[11px] text-slate-300 truncate">{g.description}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    RTP {g.rtp}% • Bet ₹{g.minWager}–₹{g.maxWager.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                  g.isActive
                    ? "zanthium-orange-gradient text-white"
                    : "bg-[#3A3A3A] text-slate-400"
                }`}
              >
                {g.isActive ? "Play" : "Paused"}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
