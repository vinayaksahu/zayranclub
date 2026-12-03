"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Dices, Rocket, Spade, Bomb, RefreshCw } from "lucide-react";

export default function GameArenaPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "big-small";

  const [wager, setWager] = useState(100);
  const [balance, setBalance] = useState(10000);
  const [history, setHistory] = useState<string[]>([]);

  // Big Small state
  const [dice, setDice] = useState<[number, number, number]>([4, 5, 3]);
  const [bsResult, setBsResult] = useState<string>("");

  // Crash state
  const [multiplier, setMultiplier] = useState(1.0);
  const [crashRunning, setCrashRunning] = useState(false);
  const [crashedAt, setCrashedAt] = useState<number | null>(null);

  // Andar Bahar state
  const [joker, setJoker] = useState("K♠");
  const [abResult, setAbResult] = useState("");

  // Mines state
  const [mineCount, setMineCount] = useState(3);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [minesHit, setMinesHit] = useState(false);

  useEffect(() => {
    if (!crashRunning) return;
    const target = Number((1.2 + Math.random() * 4).toFixed(2));
    const timer = setInterval(() => {
      setMultiplier((prev) => {
        const next = Number((prev + 0.05).toFixed(2));
        if (next >= target) {
          clearInterval(timer);
          setCrashRunning(false);
          setCrashedAt(target);
          setHistory((h) => [`Crashed @ ${target}x`, ...h.slice(0, 7)]);
          return target;
        }
        return next;
      });
    }, 80);
    return () => clearInterval(timer);
  }, [crashRunning]);

  const playBigSmall = (choice: "BIG" | "SMALL") => {
    const d: [number, number, number] = [
      Math.floor(Math.random() * 6) + 1,
      Math.floor(Math.random() * 6) + 1,
      Math.floor(Math.random() * 6) + 1,
    ];
    const sum = d[0] + d[1] + d[2];
    const outcome = sum >= 11 ? "BIG" : "SMALL";
    const win = choice === outcome;
    setDice(d);
    setBalance((b) => Number((b - wager + (win ? wager * 1.96 : 0)).toFixed(2)));
    setBsResult(`${outcome} (Sum ${sum}) — ${win ? "WON" : "LOST"}`);
    setHistory((h) => [`${outcome} (${sum})`, ...h.slice(0, 7)]);
  };

  const playAndarBahar = (choice: "ANDAR" | "BAHAR") => {
    const ranks = ["A", "7", "9", "J", "Q", "K"];
    const suits = ["♠", "♥", "♦", "♣"];
    setJoker(
      `${ranks[Math.floor(Math.random() * ranks.length)]}${suits[Math.floor(Math.random() * suits.length)]}`
    );
    const winner: "ANDAR" | "BAHAR" = Math.random() > 0.5 ? "ANDAR" : "BAHAR";
    const win = choice === winner;
    setBalance((b) => Number((b - wager + (win ? wager * 1.9 : 0)).toFixed(2)));
    setAbResult(`Winner: ${winner} — ${win ? "WON" : "LOST"}`);
    setHistory((h) => [winner, ...h.slice(0, 7)]);
  };

  const clickMineTile = (idx: number) => {
    if (minesHit || revealed.includes(idx)) return;
    if (Math.random() < mineCount / 25) {
      setMinesHit(true);
      setBalance((b) => b - wager);
      setHistory((h) => [`Mine Hit @ Tile ${idx + 1}`, ...h.slice(0, 7)]);
    } else {
      setRevealed((r) => [...r, idx]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#12161f] border border-amber-500/20">
        <div>
          <h1 className="text-2xl font-bold capitalize gold-text">{slug.replace("-", " ")}</h1>
          <p className="text-xs text-zinc-400">Server-authoritative virtual-credit demo arena</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-zinc-400">Demo Balance</div>
          <div className="text-lg font-bold text-amber-300">{balance.toFixed(2)} ZC</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#12161f] border border-amber-500/20 space-y-6">
          {slug === "big-small" && (
            <div className="text-center space-y-6">
              <Dices className="w-10 h-10 text-amber-300 mx-auto" />
              <div className="flex justify-center gap-4">
                {dice.map((d, i) => (
                  <div
                    key={i}
                    className="w-16 h-16 rounded-2xl bg-[#171c28] border border-amber-500/40 flex items-center justify-center text-2xl font-bold text-amber-300"
                  >
                    {d}
                  </div>
                ))}
              </div>
              {bsResult && <div className="text-sm font-semibold text-amber-200">{bsResult}</div>}
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => playBigSmall("BIG")}
                  className="px-8 py-3 rounded-xl gold-gradient text-black font-bold"
                >
                  Bet BIG (11–18)
                </button>
                <button
                  onClick={() => playBigSmall("SMALL")}
                  className="px-8 py-3 rounded-xl bg-[#171c28] border border-amber-500/40 text-amber-300 font-bold"
                >
                  Bet SMALL (3–10)
                </button>
              </div>
            </div>
          )}

          {slug === "crash" && (
            <div className="text-center space-y-6">
              <Rocket className="w-10 h-10 text-amber-300 mx-auto" />
              <div className="text-5xl font-black gold-text">{multiplier.toFixed(2)}x</div>
              {crashedAt && !crashRunning && (
                <div className="text-xs text-red-400">Crashed at {crashedAt}x</div>
              )}
              <div className="flex justify-center gap-4">
                <button
                  disabled={crashRunning}
                  onClick={() => {
                    setMultiplier(1.0);
                    setCrashedAt(null);
                    setCrashRunning(true);
                  }}
                  className="px-8 py-3 rounded-xl gold-gradient text-black font-bold disabled:opacity-50"
                >
                  Launch Round
                </button>
                <button
                  disabled={!crashRunning}
                  onClick={() => {
                    setCrashRunning(false);
                    setBalance((b) => Number((b + wager * (multiplier - 1)).toFixed(2)));
                    setHistory((h) => [`Cashed @ ${multiplier}x`, ...h.slice(0, 7)]);
                  }}
                  className="px-8 py-3 rounded-xl bg-emerald-500 text-black font-bold disabled:opacity-50"
                >
                  Cash Out
                </button>
              </div>
            </div>
          )}

          {slug === "andar-bahar" && (
            <div className="text-center space-y-6">
              <Spade className="w-10 h-10 text-amber-300 mx-auto" />
              <div className="inline-block px-6 py-4 rounded-2xl bg-[#171c28] border border-amber-500/40">
                <div className="text-xs text-zinc-400">Joker Card</div>
                <div className="text-3xl font-bold text-amber-300 mt-1">{joker}</div>
              </div>
              {abResult && <div className="text-sm font-semibold text-amber-200">{abResult}</div>}
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => playAndarBahar("ANDAR")}
                  className="px-8 py-3 rounded-xl gold-gradient text-black font-bold"
                >
                  Bet ANDAR (1.9x)
                </button>
                <button
                  onClick={() => playAndarBahar("BAHAR")}
                  className="px-8 py-3 rounded-xl bg-[#171c28] border border-amber-500/40 text-amber-300 font-bold"
                >
                  Bet BAHAR (2.0x)
                </button>
              </div>
            </div>
          )}

          {slug === "mines" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-300 font-semibold">
                  <Bomb className="w-5 h-5" /> 5×5 Vault Mines ({mineCount} Mines)
                </div>
                <button
                  onClick={() => {
                    setRevealed([]);
                    setMinesHit(false);
                  }}
                  className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-[#171c28] border border-amber-500/30 text-amber-300"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reset Board
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2 max-w-sm mx-auto">
                {Array.from({ length: 25 }, (_, i) => {
                  const isSafe = revealed.includes(i);
                  return (
                    <button
                      key={i}
                      onClick={() => clickMineTile(i)}
                      className={`aspect-square rounded-xl border text-sm font-bold transition ${
                        isSafe
                          ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                          : minesHit
                          ? "bg-red-500/20 border-red-500/40 text-red-300"
                          : "bg-[#171c28] border-amber-500/20 hover:border-amber-400"
                      }`}
                    >
                      {isSafe ? "💎" : "?"}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/20 space-y-5">
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Wager (Zayran Credits)</label>
            <input
              type="number"
              value={wager}
              onChange={(e) => setWager(Math.max(10, Number(e.target.value)))}
              className="w-full px-3 py-2 rounded-xl bg-[#090b0f] border border-amber-500/30 text-amber-200"
            />
          </div>
          {slug === "mines" && (
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Mines Count (1–24)</label>
              <input
                type="number"
                min={1}
                max={24}
                value={mineCount}
                onChange={(e) => setMineCount(Math.min(24, Math.max(1, Number(e.target.value))))}
                className="w-full px-3 py-2 rounded-xl bg-[#090b0f] border border-amber-500/30 text-amber-200"
              />
            </div>
          )}
          <div>
            <h3 className="text-xs uppercase tracking-wider text-zinc-400 mb-2">Recent Rounds</h3>
            <ul className="space-y-1.5 text-xs text-zinc-300">
              {history.length === 0 && <li className="text-zinc-500">No rounds played yet.</li>}
              {history.map((item, idx) => (
                <li key={idx} className="px-3 py-1.5 rounded-lg bg-[#090b0f] border border-white/5">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
