"use client";

import React, { useEffect, useState } from "react";
import { History } from "lucide-react";
import { GameHistoryRecord, INITIAL_GAME_HISTORY, loadZayranStore } from "@/lib/zayran-store";

export default function HistoryPage() {
  const [rows, setRows] = useState<GameHistoryRecord[]>(INITIAL_GAME_HISTORY);

  useEffect(() => {
    const sync = () => setRows(loadZayranStore().gameHistory);
    sync();
    window.addEventListener("zayran-store-change", sync);
    return () => window.removeEventListener("zayran-store-change", sync);
  }, []);

  return (
    <div className="bg-[#1f1f1f] min-h-screen space-y-3 pb-8">
      <div className="zanthium-orange-gradient px-4 py-5 text-white rounded-b-3xl">
        <div className="flex items-center gap-2 text-lg font-extrabold">
          <History className="w-5 h-5" /> Game History
        </div>
        <p className="text-[11px] opacity-90 mt-0.5">
          Recent settled demo rounds across all games
        </p>
      </div>

      <div className="px-3 space-y-2">
        {rows.map((r) => (
          <div
            key={r.id}
            className="p-3.5 rounded-2xl bg-[#2e2e2e] border border-white/10 shadow-sm flex items-center justify-between text-xs"
          >
            <div>
              <div className="font-bold text-white">{r.gameName}</div>
              <div className="text-[11px] text-slate-300">
                Choice: {r.choice} • Wager: ₹{r.wager.toLocaleString("en-IN")}
              </div>
              <div className="text-[10px] font-mono text-slate-400">Round #{r.roundNumber}</div>
            </div>
            <div className="text-right">
              <div className="font-extrabold text-white tabular-nums">
                ₹{r.payout.toLocaleString("en-IN")}
              </div>
              <div className={`font-bold ${r.isWin ? "text-[#40ad72]" : "text-[#fd565c]"}`}>
                {r.isWin ? "WON" : "LOST"}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
