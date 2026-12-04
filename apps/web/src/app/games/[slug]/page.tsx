"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Rocket, Spade, Bomb, RefreshCw } from "lucide-react";

const winGoModes = ["30sec", "1Min", "3Min", "5Min"] as const;
const multipliers = ["X1", "X5", "X10", "X20", "X50", "X100"] as const;

export default function GameArenaPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "big-small";

  const [wager, setWager] = useState(100);
  const [balance, setBalance] = useState(10000);
  const [mode, setMode] = useState<(typeof winGoModes)[number]>("30sec");
  const [mult, setMult] = useState<(typeof multipliers)[number]>("X1");
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [bsHistory, setBsHistory] = useState([
    { period: "202612040015", num: 7, size: "Big", color: "Green" },
    { period: "202612040014", num: 2, size: "Small", color: "Red" },
    { period: "202612040013", num: 5, size: "Big", color: "Green/Violet" },
    { period: "202612040012", num: 0, size: "Small", color: "Red/Violet" },
    { period: "202612040011", num: 9, size: "Big", color: "Green" },
  ]);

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
    const t = setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 30 : s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, []);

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
          return target;
        }
        return next;
      });
    }, 80);
    return () => clearInterval(timer);
  }, [crashRunning]);

  const playWinGo = (betType: string) => {
    const num = Math.floor(Math.random() * 10);
    const size = num >= 5 ? "Big" : "Small";
    const color = num === 0 ? "Red/Violet" : num === 5 ? "Green/Violet" : num % 2 === 1 ? "Green" : "Red";
    const isWin = betType === size || betType === String(num) || color.includes(betType);
    const multVal = Number(mult.replace("X", ""));
    const stake = wager * multVal;
    setBalance((b) => Number((b - stake + (isWin ? stake * 1.96 : 0)).toFixed(2)));
    setBsHistory((h) => [
      { period: `2026120400${16 + h.length}`, num, size, color },
      ...h.slice(0, 7),
    ]);
  };

  return (
    <div className="space-y-4">
      {/* Top Wallet Bar (Reference-matched) */}
      <div className="p-4 rounded-2xl bg-[#12161f] border border-amber-500/25 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] text-zinc-400">Wallet balance (Demo)</div>
            <div className="text-xl font-extrabold gold-text">{balance.toFixed(2)} ZC</div>
          </div>
          <div className="flex gap-2">
            <Link
              href="/wallet"
              className="px-3 py-1.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-bold"
            >
              Withdraw
            </Link>
            <Link
              href="/wallet"
              className="px-3 py-1.5 rounded-xl gold-gradient text-black text-xs font-bold"
            >
              Deposit
            </Link>
          </div>
        </div>
      </div>

      {slug === "big-small" && (
        <div className="space-y-4">
          {/* 4 Mode Tabs */}
          <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#12161f] border border-amber-500/15">
            {winGoModes.map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`py-2 rounded-lg text-[11px] font-bold ${
                  mode === m ? "gold-gradient text-black" : "text-zinc-400"
                }`}
              >
                WinGo {m}
              </button>
            ))}
          </div>

          {/* Round Ticket Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#23190d] to-[#12161f] border border-amber-500/30 flex items-center justify-between">
            <div className="space-y-1.5">
              <div className="text-[11px] text-amber-300 font-semibold">WinGo {mode}</div>
              <div className="flex gap-1.5">
                {bsHistory.slice(0, 5).map((h, i) => (
                  <span
                    key={i}
                    className="w-6 h-6 rounded-full bg-[#090b0f] border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center justify-center"
                  >
                    {h.num}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-zinc-400">Time remaining</div>
              <div className="text-2xl font-black text-amber-300 font-mono">
                00:{String(secondsLeft).padStart(2, "0")}
              </div>
              <div className="text-[10px] text-zinc-500">202612040016</div>
            </div>
          </div>

          {/* Betting Controls */}
          <div className="p-4 rounded-2xl bg-[#12161f] border border-amber-500/20 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => playWinGo("Green")}
                className="py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                Green
              </button>
              <button
                onClick={() => playWinGo("Violet")}
                className="py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
              >
                Violet
              </button>
              <button
                onClick={() => playWinGo("Red")}
                className="py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Red
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <button
                  key={n}
                  onClick={() => playWinGo(String(n))}
                  className="py-2 rounded-full bg-[#090b0f] border border-amber-500/30 text-amber-300 font-bold text-sm hover:border-amber-400"
                >
                  {n}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {multipliers.map((m) => (
                <button
                  key={m}
                  onClick={() => setMult(m)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                    mult === m ? "gold-gradient text-black" : "bg-[#090b0f] text-zinc-400"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => playWinGo("Big")}
                className="py-2.5 rounded-xl bg-amber-500 text-black font-bold text-sm"
              >
                Big
              </button>
              <button
                onClick={() => playWinGo("Small")}
                className="py-2.5 rounded-xl bg-sky-500 text-black font-bold text-sm"
              >
                Small
              </button>
            </div>
          </div>

          {/* Game History Table */}
          <div className="p-4 rounded-2xl bg-[#12161f] border border-amber-500/15 space-y-2">
            <div className="text-xs font-bold text-amber-300">Game History</div>
            <div className="grid grid-cols-4 text-[11px] text-zinc-400 pb-1 border-b border-white/10">
              <span>Period</span>
              <span className="text-center">Number</span>
              <span className="text-center">Big Small</span>
              <span className="text-right">Color</span>
            </div>
            {bsHistory.map((h, i) => (
              <div key={i} className="grid grid-cols-4 text-xs py-1 border-b border-white/5">
                <span className="text-zinc-400 truncate">{h.period}</span>
                <span className="text-center font-bold text-amber-300">{h.num}</span>
                <span className="text-center text-zinc-200">{h.size}</span>
                <span className="text-right text-emerald-400">{h.color}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {slug === "crash" && (
        <div className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/20 text-center space-y-5">
          <Rocket className="w-10 h-10 text-amber-300 mx-auto" />
          <div className="text-5xl font-black gold-text">{multiplier.toFixed(2)}x</div>
          {crashedAt && !crashRunning && (
            <div className="text-xs text-red-400">Crashed at {crashedAt}x</div>
          )}
          <div className="flex justify-center gap-3">
            <button
              disabled={crashRunning}
              onClick={() => {
                setMultiplier(1.0);
                setCrashedAt(null);
                setCrashRunning(true);
              }}
              className="px-6 py-2.5 rounded-xl gold-gradient text-black font-bold text-sm disabled:opacity-50"
            >
              Launch
            </button>
            <button
              disabled={!crashRunning}
              onClick={() => {
                setCrashRunning(false);
                setBalance((b) => Number((b + wager * (multiplier - 1)).toFixed(2)));
              }}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-sm disabled:opacity-50"
            >
              Cash Out
            </button>
          </div>
        </div>
      )}

      {slug === "andar-bahar" && (
        <div className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/20 text-center space-y-5">
          <Spade className="w-10 h-10 text-amber-300 mx-auto" />
          <div className="inline-block px-6 py-4 rounded-2xl bg-[#090b0f] border border-amber-500/40">
            <div className="text-xs text-zinc-400">Joker Card</div>
            <div className="text-3xl font-bold text-amber-300">{joker}</div>
          </div>
          {abResult && <div className="text-xs text-amber-200">{abResult}</div>}
          <div className="flex justify-center gap-3">
            <button
              onClick={() => {
                const win = Math.random() > 0.5;
                setBalance((b) => Number((b - wager + (win ? wager * 1.9 : 0)).toFixed(2)));
                setAbResult(win ? "ANDAR WON!" : "BAHAR WON!");
              }}
              className="px-6 py-2.5 rounded-xl gold-gradient text-black font-bold text-sm"
            >
              ANDAR (1.9x)
            </button>
            <button
              onClick={() => {
                const win = Math.random() > 0.5;
                setBalance((b) => Number((b - wager + (win ? wager * 2.0 : 0)).toFixed(2)));
                setAbResult(win ? "BAHAR WON!" : "ANDAR WON!");
              }}
              className="px-6 py-2.5 rounded-xl bg-[#090b0f] border border-amber-500/40 text-amber-300 font-bold text-sm"
            >
              BAHAR (2.0x)
            </button>
          </div>
        </div>
      )}

      {slug === "mines" && (
        <div className="p-5 rounded-2xl bg-[#12161f] border border-amber-500/20 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <Bomb className="w-4 h-4" /> 5×5 Vault Mines ({mineCount})
            </div>
            <button
              onClick={() => {
                setRevealed([]);
                setMinesHit(false);
              }}
              className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-lg bg-[#090b0f] border border-amber-500/30 text-amber-300"
            >
              <RefreshCw className="w-3 h-3" /> Reset
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 25 }, (_, i) => {
              const isSafe = revealed.includes(i);
              return (
                <button
                  key={i}
                  onClick={() => {
                    if (minesHit || isSafe) return;
                    if (Math.random() < mineCount / 25) {
                      setMinesHit(true);
                      setBalance((b) => b - wager);
                    } else {
                      setRevealed((r) => [...r, i]);
                    }
                  }}
                  className={`aspect-square rounded-xl border text-sm font-bold ${
                    isSafe
                      ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                      : minesHit
                      ? "bg-red-500/20 border-red-500/40 text-red-300"
                      : "bg-[#090b0f] border-amber-500/20"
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
  );
}
