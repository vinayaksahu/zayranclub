"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { RefreshCw, Volume2, Clock, Rocket, Spade, Bomb, Trophy, AlertTriangle } from "lucide-react";
import {
  getSessionUser,
  loadZayranStore,
  saveZayranStore,
  GameType,
} from "@/lib/zayran-store";

const winGoModes = ["30sec", "1Min", "3Min", "5Min"] as const;
const multOptions = [1, 5, 10, 20, 50, 100] as const;

function getBallStyle(n: number): string {
  if (n === 0) return "bg-gradient-to-br from-[#fb5b5b] via-[#fb5b5b] to-[#c86eff]";
  if (n === 5) return "bg-gradient-to-br from-[#18b660] via-[#18b660] to-[#c86eff]";
  if (n % 2 === 1) return "bg-gradient-to-b from-[#4be18a] to-[#18b660]";
  return "bg-gradient-to-b from-[#ff8585] to-[#fb5b5b]";
}

function getNumTextColor(n: number): string {
  if (n === 0 || n % 2 === 0) return "text-[#fb5b5b]";
  return "text-[#18b660]";
}

export default function GameArenaPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "big-small";

  const [balance, setBalance] = useState(10000);
  const [gamePaused, setGamePaused] = useState(false);
  const [announcement, setAnnouncement] = useState(
    "Welcome to ZayranClub WinGo Demo! Virtual credits only."
  );
  const [mode, setMode] = useState<(typeof winGoModes)[number]>("30sec");
  const [mult, setMult] = useState<number>(1);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [historyTab, setHistoryTab] = useState<"game" | "chart" | "my">("game");
  const [betModal, setBetModal] = useState<{ label: string; colorClass: string } | null>(null);
  const [baseStake, setBaseStake] = useState(10);
  const [qty, setQty] = useState(1);

  const [bsHistory, setBsHistory] = useState([
    { period: "20261204100051218", num: 3, size: "Small", color: "Green" },
    { period: "20261204100051217", num: 4, size: "Small", color: "Red" },
    { period: "20261204100051216", num: 3, size: "Small", color: "Green" },
    { period: "20261204100051215", num: 7, size: "Big", color: "Green" },
    { period: "20261204100051214", num: 5, size: "Big", color: "Green/Violet" },
  ]);
  const [myBets, setMyBets] = useState<{ period: string; select: string; amount: number; status: string }[]>([]);

  // Crash, Andar Bahar, Mines, Rummy states
  const [multiplier, setMultiplier] = useState(1.0);
  const [crashRunning, setCrashRunning] = useState(false);
  const [crashedAt, setCrashedAt] = useState<number | null>(null);
  const [joker] = useState("K♠");
  const [abResult, setAbResult] = useState("");
  const [revealed, setRevealed] = useState<number[]>([]);
  const [minesHit, setMinesHit] = useState(false);
  const [rummyMode, setRummyMode] = useState<"POINTS" | "POOL" | "DEALS">("POINTS");
  const [rummyResult, setRummyResult] = useState<{
    jokerRank: string;
    cards: string[];
    playerScore: number;
    dealerScore: number;
    isWin: boolean;
    payout: number;
  } | null>(null);

  useEffect(() => {
    const syncStore = () => {
      const store = loadZayranStore();
      const user = getSessionUser();
      if (user) {
        setBalance(user.balance);
      }
      setAnnouncement(store.platform.marqueeAnnouncement);
      const matchedGame = store.games.find((g) => g.slug === slug);
      setGamePaused(Boolean(matchedGame && !matchedGame.isActive));
    };
    syncStore();
    window.addEventListener("zayran-store-change", syncStore);
    window.addEventListener("zayran-auth-change", syncStore);
    return () => {
      window.removeEventListener("zayran-store-change", syncStore);
      window.removeEventListener("zayran-auth-change", syncStore);
    };
  }, [slug]);

  const applyWalletDelta = (
    delta: number,
    wager: number,
    payout: number,
    choice: string,
    gameType: GameType,
    gameName: string
  ) => {
    setBalance((b) => {
      const nextBal = Number((b + delta).toFixed(2));
      const user = getSessionUser();
      if (user) {
        const store = loadZayranStore();
        saveZayranStore({
          ...store,
          users: store.users.map((u) =>
            u.id === user.id
              ? { ...u, balance: nextBal, totalWager: u.totalWager + wager }
              : u
          ),
          gameHistory: [
            {
              id: `gh-${Date.now()}`,
              roundNumber: String(Date.now()).slice(-11),
              gameType,
              gameName,
              uid: user.uid,
              displayName: user.displayName,
              wager,
              payout,
              multiplier: wager > 0 ? Number((payout / wager).toFixed(2)) : 0,
              choice,
              isWin: payout > 0,
              outcomeHash: Math.random().toString(16).slice(2, 18),
              createdAt: new Date().toISOString(),
            },
            ...store.gameHistory.slice(0, 49),
          ],
        });
      }
      return nextBal;
    });
  };

  useEffect(() => {
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          const num = Math.floor(Math.random() * 10);
          const size = num >= 5 ? "Big" : "Small";
          const color =
            num === 0 ? "Red/Violet" : num === 5 ? "Green/Violet" : num % 2 === 1 ? "Green" : "Red";
          setBsHistory((prev) => [
            {
              period: String(BigInt(prev[0].period) + 1n),
              num,
              size,
              color,
            },
            ...prev.slice(0, 9),
          ]);
          return 30;
        }
        return s - 1;
      });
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

  const confirmBet = () => {
    if (!betModal) return;
    const total = baseStake * qty * mult;
    if (total > balance) return;
    const num = Math.floor(Math.random() * 10);
    const size = num >= 5 ? "Big" : "Small";
    const color =
      num === 0 ? "Red/Violet" : num === 5 ? "Green/Violet" : num % 2 === 1 ? "Green" : "Red";
    const isWin =
      betModal.label === size || betModal.label === String(num) || color.includes(betModal.label);
    const payout = isWin ? Number((total * 1.96).toFixed(2)) : 0;

    applyWalletDelta(
      payout - total,
      total,
      payout,
      betModal.label,
      "BIG_SMALL",
      "Royal Big Small (Win Go)"
    );
    const nextPeriod = String(BigInt(bsHistory[0].period) + 1n);
    setBsHistory((h) => [{ period: nextPeriod, num, size, color }, ...h.slice(0, 9)]);
    setMyBets((m) => [
      { period: nextPeriod, select: betModal.label, amount: total, status: isWin ? `+${payout}` : `-${total}` },
      ...m,
    ]);
    setBetModal(null);
  };

  return (
    <div className="space-y-3">
      {/* Coral Curved Header + White Wallet Card */}
      <div className="daman-header-gradient px-3 pt-2 pb-5 rounded-b-3xl">
        <div className="bg-white rounded-2xl p-4 shadow-md text-center space-y-2.5">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xl font-extrabold text-[#1e2637]">
              ₹{balance.toFixed(2)}
            </span>
            <RefreshCw className="w-4 h-4 text-slate-400 cursor-pointer" />
          </div>
          <div className="text-xs text-slate-500">Wallet balance</div>
          <div className="grid grid-cols-2 gap-4 pt-1">
            <Link
              href="/wallet"
              className="py-2 rounded-full bg-[#fb5b5b] text-white font-bold text-sm shadow-sm"
            >
              Withdraw
            </Link>
            <Link
              href="/wallet"
              className="py-2 rounded-full bg-[#18b660] text-white font-bold text-sm shadow-sm"
            >
              Deposit
            </Link>
          </div>
        </div>
      </div>

      <div className="px-3 space-y-3">
        {/* Marquee Notice */}
        <div className="bg-white rounded-full px-3 py-1.5 flex items-center justify-between text-xs shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <Volume2 className="w-4 h-4 text-[#f95959] shrink-0" />
            <span className="truncate text-slate-600">{announcement}</span>
          </div>
          <Link
            href="/notifications"
            className="px-3 py-0.5 rounded-full daman-gradient text-white text-[11px] font-semibold shrink-0"
          >
            Detail
          </Link>
        </div>

        {gamePaused && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center space-y-1.5">
            <AlertTriangle className="w-6 h-6 text-amber-600 mx-auto" />
            <div className="text-sm font-bold text-amber-900">Game Paused by Admin</div>
            <div className="text-xs text-amber-700">
              This room is currently disabled in Admin Games Management.
            </div>
          </div>
        )}

        {slug === "big-small" && (
          <>
            {/* 4 Mode Tabs */}
            <div className="grid grid-cols-4 bg-white rounded-xl p-1 shadow-sm">
              {winGoModes.map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`py-2 rounded-xl flex flex-col items-center gap-0.5 text-[11px] font-semibold transition ${
                    mode === m ? "daman-gradient text-white shadow" : "text-slate-500"
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>Win Go</span>
                  <span>{m}</span>
                </button>
              ))}
            </div>

            {/* Coral Ticket Card */}
            <div className="daman-gradient rounded-2xl p-3.5 text-white grid grid-cols-2 items-center shadow-md divide-x divide-dashed divide-white/40">
              <div className="space-y-2 pr-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full border border-white/60 text-[11px]">
                  How to play
                </span>
                <div className="text-xs font-bold">Win Go {mode}</div>
                <div className="flex gap-1.5">
                  {bsHistory.slice(0, 5).map((h, i) => (
                    <span
                      key={i}
                      className={`w-6 h-6 rounded-full ${getBallStyle(
                        h.num
                      )} text-white text-xs font-extrabold flex items-center justify-center border border-white/70 shadow`}
                    >
                      {h.num}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right space-y-1">
                <div className="text-xs font-semibold">Time remaining</div>
                <div className="flex items-center justify-end gap-1 font-mono font-black text-lg">
                  <span className="bg-white text-[#1e2637] px-1.5 py-0.5 rounded">0</span>
                  <span className="bg-white text-[#1e2637] px-1.5 py-0.5 rounded">0</span>
                  <span>:</span>
                  <span className="bg-white text-[#1e2637] px-1.5 py-0.5 rounded">
                    {String(Math.floor(secondsLeft / 10))}
                  </span>
                  <span className="bg-white text-[#1e2637] px-1.5 py-0.5 rounded">
                    {String(secondsLeft % 10)}
                  </span>
                </div>
                <div className="text-[11px] font-medium opacity-95">{bsHistory[0].period}</div>
              </div>
            </div>

            {/* Betting Controls Card */}
            <div className="bg-white rounded-2xl p-3.5 shadow-sm space-y-3">
              {/* Green / Violet / Red */}
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  onClick={() => setBetModal({ label: "Green", colorClass: "bg-[#18b660]" })}
                  className="py-2.5 rounded-tr-xl rounded-bl-xl bg-[#18b660] text-white font-semibold text-sm shadow-sm"
                >
                  Green
                </button>
                <button
                  onClick={() => setBetModal({ label: "Violet", colorClass: "bg-[#c86eff]" })}
                  className="py-2.5 rounded-xl bg-[#c86eff] text-white font-semibold text-sm shadow-sm"
                >
                  Violet
                </button>
                <button
                  onClick={() => setBetModal({ label: "Red", colorClass: "bg-[#fb5b5b]" })}
                  className="py-2.5 rounded-tl-xl rounded-br-xl bg-[#fb5b5b] text-white font-semibold text-sm shadow-sm"
                >
                  Red
                </button>
              </div>

          {/* 0-9 Glossy 3D Poker-Chip Balls (white center + colored ring) */}
          <div className="grid grid-cols-5 gap-2.5 bg-[#f7f8ff] p-2.5 rounded-xl">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                onClick={() => setBetModal({ label: String(n), colorClass: getBallStyle(n) })}
                className={`mx-auto w-11 h-11 rounded-full ${getBallStyle(
                  n
                )} p-1.5 shadow-md flex items-center justify-center active:scale-95 transition`}
              >
                <span
                  className={`w-full h-full rounded-full bg-white/95 flex items-center justify-center font-black text-base ${getNumTextColor(
                    n
                  )}`}
                >
                  {n}
                </span>
              </button>
            ))}
          </div>

              {/* Random + X1..X100 */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <button
                  onClick={() => {
                    const r = Math.floor(Math.random() * 10);
                    setBetModal({ label: String(r), colorClass: getBallStyle(r) });
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#f95959] text-[#f95959] text-xs font-medium shrink-0"
                >
                  Random
                </button>
                {multOptions.map((m) => (
                  <button
                    key={m}
                    onClick={() => setMult(m)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                      mult === m ? "bg-[#18b660] text-white" : "bg-[#f7f8ff] text-slate-600"
                    }`}
                  >
                    X{m}
                  </button>
                ))}
              </div>

              {/* Joined Big / Small Bar */}
              <div className="grid grid-cols-2 rounded-full overflow-hidden shadow-sm">
                <button
                  onClick={() => setBetModal({ label: "Big", colorClass: "bg-[#ffa82e]" })}
                  className="py-2.5 bg-[#ffa82e] text-white font-bold text-sm"
                >
                  Big
                </button>
                <button
                  onClick={() => setBetModal({ label: "Small", colorClass: "bg-[#6da7f4]" })}
                  className="py-2.5 bg-[#6da7f4] text-white font-bold text-sm"
                >
                  Small
                </button>
              </div>
            </div>

            {/* History Tabs */}
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: "game", label: "Game history" },
                { id: "chart", label: "Chart" },
                { id: "strategy", label: "Follow Strategy" },
                { id: "my", label: "My history" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setHistoryTab(t.id as "game" | "chart" | "my")}
                  className={`py-2 rounded-xl text-xs font-semibold ${
                    historyTab === t.id
                      ? "daman-gradient text-white shadow"
                      : "bg-white text-slate-600"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* History Table */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-[#f95959] text-white grid grid-cols-4 text-xs font-semibold py-2.5 px-3">
                <span>Period</span>
                <span className="text-center">Number</span>
                <span className="text-center">Big Small</span>
                <span className="text-right">Color</span>
              </div>
              {historyTab === "my" ? (
                <div className="divide-y divide-slate-100 text-xs">
                  {myBets.length === 0 && (
                    <div className="p-4 text-center text-slate-400">No bets placed yet.</div>
                  )}
                  {myBets.map((b, i) => (
                    <div key={i} className="grid grid-cols-4 py-2.5 px-3 items-center">
                      <span className="truncate text-slate-600">{b.period}</span>
                      <span className="text-center font-bold">{b.select}</span>
                      <span className="text-center">₹{b.amount}</span>
                      <span
                        className={`text-right font-bold ${
                          b.status.startsWith("+") ? "text-[#18b660]" : "text-[#fb5b5b]"
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {bsHistory.map((h, i) => (
                    <div key={i} className="grid grid-cols-4 py-2.5 px-3 items-center">
                      <span className="truncate text-slate-600">{h.period}</span>
                      <span className={`text-center text-lg font-black ${getNumTextColor(h.num)}`}>
                        {h.num}
                      </span>
                      <span className="text-center text-slate-700">{h.size}</span>
                      <span className="flex justify-end gap-1">
                        {h.color.includes("Green") && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#18b660]" />
                        )}
                        {h.color.includes("Red") && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#fb5b5b]" />
                        )}
                        {h.color.includes("Violet") && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#c86eff]" />
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {slug === "crash" && (
          <div className="bg-white rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <Rocket className="w-10 h-10 text-[#f95959] mx-auto" />
            <div className="text-5xl font-black text-[#f95959]">{multiplier.toFixed(2)}x</div>
            {crashedAt && !crashRunning && (
              <div className="text-xs text-rose-500">Crashed at {crashedAt}x</div>
            )}
            <div className="flex justify-center gap-3">
              <button
                disabled={crashRunning}
                onClick={() => {
                  setMultiplier(1.0);
                  setCrashedAt(null);
                  setCrashRunning(true);
                }}
                className="px-6 py-2.5 rounded-full daman-gradient text-white font-bold text-sm disabled:opacity-50"
              >
                Launch
              </button>
              <button
                disabled={!crashRunning}
                onClick={() => {
                  setCrashRunning(false);
                  setBalance((b) => Number((b + 100 * (multiplier - 1)).toFixed(2)));
                }}
                className="px-6 py-2.5 rounded-full bg-[#18b660] text-white font-bold text-sm disabled:opacity-50"
              >
                Cash Out
              </button>
            </div>
          </div>
        )}

        {slug === "andar-bahar" && (
          <div className="bg-white rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <Spade className="w-10 h-10 text-[#f95959] mx-auto" />
            <div className="inline-block px-6 py-4 rounded-2xl bg-[#f7f8ff] border border-slate-200">
              <div className="text-xs text-slate-400">Joker Card</div>
              <div className="text-3xl font-bold text-[#1e2637]">{joker}</div>
            </div>
            {abResult && <div className="text-xs font-bold text-[#18b660]">{abResult}</div>}
            <div className="flex justify-center gap-3">
              <button
                onClick={() => {
                  const win = Math.random() > 0.5;
                  setBalance((b) => Number((b - 100 + (win ? 190 : 0)).toFixed(2)));
                  setAbResult(win ? "ANDAR WON!" : "BAHAR WON!");
                }}
                className="px-6 py-2.5 rounded-full daman-gradient text-white font-bold text-sm"
              >
                ANDAR (1.9x)
              </button>
              <button
                onClick={() => {
                  const win = Math.random() > 0.5;
                  setBalance((b) => Number((b - 100 + (win ? 200 : 0)).toFixed(2)));
                  setAbResult(win ? "BAHAR WON!" : "ANDAR WON!");
                }}
                className="px-6 py-2.5 rounded-full bg-[#6da7f4] text-white font-bold text-sm"
              >
                BAHAR (2.0x)
              </button>
            </div>
          </div>
        )}

        {slug === "mines" && (
          <div className="bg-white rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#1e2637] flex items-center gap-1.5">
                <Bomb className="w-4 h-4 text-[#f95959]" /> 5×5 Mines
              </span>
              <button
                onClick={() => {
                  setRevealed([]);
                  setMinesHit(false);
                }}
                className="text-xs px-3 py-1 rounded-full bg-[#f7f8ff] text-[#f95959] font-semibold"
              >
                Reset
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
                      if (Math.random() < 0.12) {
                        setMinesHit(true);
                        applyWalletDelta(-100, 100, 0, "5 Mines", "MINES", "Vault Mines");
                      } else {
                        setRevealed((r) => [...r, i]);
                      }
                    }}
                    className={`aspect-square rounded-xl font-bold text-sm ${
                      isSafe
                        ? "bg-[#18b660] text-white"
                        : minesHit
                        ? "bg-[#fb5b5b] text-white"
                        : "bg-[#f7f8ff] border border-slate-200"
                    }`}
                  >
                    {isSafe ? "💎" : "?"}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {slug === "rummy" && (
          <div className="bg-white rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-sm text-[#1e2637]">
                <Trophy className="w-5 h-5 text-[#f95959]" /> Royal Rummy
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                13-Card Table
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-[#f7f8ff] p-1 rounded-xl">
              {(["POINTS", "POOL", "DEALS"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setRummyMode(m)}
                  className={`py-2 rounded-lg text-xs font-bold ${
                    rummyMode === m ? "daman-gradient text-white shadow" : "text-slate-500"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                const wager = 100;
                if (balance < wager) return;
                const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
                const suits = ["♠", "♥", "♦", "♣"];
                const cards = Array.from({ length: 13 }, () => {
                  const r = ranks[Math.floor(Math.random() * ranks.length)];
                  const s = suits[Math.floor(Math.random() * suits.length)];
                  return `${r}${s}`;
                });
                const playerScore = 5 + Math.floor(Math.random() * 45);
                const dealerScore = 5 + Math.floor(Math.random() * 45);
                const isWin = playerScore <= dealerScore;
                const payout = isWin ? 195 : 0;
                applyWalletDelta(
                  payout - wager,
                  wager,
                  payout,
                  `${rummyMode} Table`,
                  "RUMMY",
                  "Royal Rummy"
                );
                setRummyResult({
                  jokerRank: ranks[Math.floor(Math.random() * ranks.length)],
                  cards,
                  playerScore,
                  dealerScore,
                  isWin,
                  payout,
                });
              }}
              className="w-full py-3 rounded-full daman-gradient text-white font-bold text-sm shadow"
            >
              Deal {rummyMode} Round (₹100 Stake)
            </button>

            {rummyResult && (
              <div className="p-3.5 rounded-2xl bg-[#f7f8ff] border border-slate-200 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-600">
                    Wild Joker: <span className="text-[#f95959]">{rummyResult.jokerRank}</span>
                  </span>
                  <span
                    className={`font-extrabold ${
                      rummyResult.isWin ? "text-[#18b660]" : "text-[#fb5b5b]"
                    }`}
                  >
                    {rummyResult.isWin ? `WON +₹${rummyResult.payout}` : "DEALER WON"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {rummyResult.cards.map((c, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold text-[#1e2637]"
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <div className="text-[11px] text-slate-500 flex justify-between">
                  <span>Your Deadwood: {rummyResult.playerScore} pts</span>
                  <span>Dealer: {rummyResult.dealerScore} pts</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Betting Bottom Sheet Modal (Exact Reference Flow) */}
      {betModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-white rounded-t-3xl overflow-hidden shadow-2xl">
            <div className={`${betModal.colorClass} p-4 text-center text-white`}>
              <div className="text-base font-bold">Win Go {mode}</div>
              <div className="mt-1 inline-block bg-white text-[#1e2637] px-6 py-1 rounded-lg text-xs font-bold">
                Select {betModal.label}
              </div>
            </div>

            <div className="p-4 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Balance</span>
                <div className="flex gap-1.5">
                  {[1, 10, 100, 1000].map((v) => (
                    <button
                      key={v}
                      onClick={() => setBaseStake(v)}
                      className={`px-2.5 py-1 rounded ${
                        baseStake === v ? "bg-[#f95959] text-white" : "bg-[#f7f8ff] text-slate-600"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-semibold">Quantity</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded bg-[#f95959] text-white font-bold"
                  >
                    -
                  </button>
                  <span className="px-4 py-1 bg-[#f7f8ff] rounded font-bold">{qty}</span>
                  <button
                    onClick={() => setQty((q) => q + 1)}
                    className="w-7 h-7 rounded bg-[#f95959] text-white font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-1.5">
                {multOptions.map((m) => (
                  <button
                    key={m}
                    onClick={() => setMult(m)}
                    className={`px-2 py-1 rounded ${
                      mult === m ? "bg-[#f95959] text-white" : "bg-[#f7f8ff] text-slate-600"
                    }`}
                  >
                    X{m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 text-sm font-bold">
              <button
                onClick={() => setBetModal(null)}
                className="py-3 bg-slate-100 text-slate-500"
              >
                Cancel
              </button>
              <button
                onClick={confirmBet}
                className={`col-span-2 py-3 ${betModal.colorClass} text-white`}
              >
                Total amount ₹{(baseStake * qty * mult).toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
