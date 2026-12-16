"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Gamepad2, Dices, Rocket, Spade, Bomb, Trophy } from "lucide-react";
import { INITIAL_GAMES, ManagedGame, loadZayranStore } from "@/lib/zayran-store";

function iconFor(type: string) {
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
    <div className="space-y-3.5">
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 py-5 text-white rounded-b-3xl">
        <div className="flex items-center gap-2 text-lg font-extrabold">
          <Gamepad2 className="w-5 h-5" /> Gaming Lobby
        </div>
        <p className="text-[11px] opacity-90 mt-0.5">
          All rooms synced with Admin Games Management &amp; RTP limits
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {games.map((g) => {
          const Icon = iconFor(g.type);
          return (
            <Link
              key={g.id}
              href={g.isActive ? `/games/${g.slug}` : "#"}
              onClick={(e) => {
                if (!g.isActive) e.preventDefault();
              }}
              className={`bg-white rounded-2xl p-4 shadow-sm border flex items-center justify-between gap-3 transition ${
                g.isActive
                  ? "border-slate-100 hover:border-[#f95959]/40"
                  : "border-slate-200 opacity-65 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl daman-gradient text-white flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[#1e2637] truncate">{g.name}</div>
                  <div className="text-[11px] text-slate-500 truncate">{g.description}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    RTP {g.rtp}% • Bet ₹{g.minWager}–₹{g.maxWager.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                  g.isActive
                    ? "daman-gradient text-white"
                    : "bg-slate-200 text-slate-600"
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
