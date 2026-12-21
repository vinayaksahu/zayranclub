"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { RefreshCw, Volume2, Rocket, Spade, Bomb, Trophy, AlertTriangle } from "lucide-react";
import {
  getSessionUser,
  loadZayranStore,
  saveZayranStore,
  GameType,
} from "@/lib/zayran-store";
import { WinGoArena } from "@/components/WinGoArena";
import { AviatorArena } from "@/components/games/AviatorArena";
import { ChickenRoadArena } from "@/components/games/ChickenRoadArena";
import { LuckyJetArena } from "@/components/games/LuckyJetArena";
import { TowerRushArena } from "@/components/games/TowerRushArena";

export default function GameArenaPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "big-small";

  if (slug === "big-small") {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#292929]" />}>
        <WinGoArena />
      </Suspense>
    );
  }
  if (slug === "aviator") return <AviatorArena />;
  if (slug === "chicken-road") return <ChickenRoadArena />;
  if (slug === "lucky-jet") return <LuckyJetArena />;
  if (slug === "tower-rush") return <TowerRushArena />;

  return <SecondaryGamesArena slug={slug} />;
}

function SecondaryGamesArena({ slug }: { slug: string }) {
  const [balance, setBalance] = useState(10000);
  const [gamePaused, setGamePaused] = useState(false);
  const [announcement, setAnnouncement] = useState(
    "Welcome to ZayranClub WinGo Demo! Virtual credits only."
  );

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

  return (
    <div className="space-y-3 text-[#1e2637]">
      {/* Orange Curved Header + White Wallet Card */}
      <div className="zanthium-orange-gradient px-3 pt-2 pb-5 rounded-b-3xl">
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
              href="/wallet?tab=withdraw"
              className="py-2 rounded-full bg-[#fb5b5b] text-white font-bold text-sm shadow-sm"
            >
              Withdraw
            </Link>
            <Link
              href="/wallet?tab=deposit"
              className="py-2 rounded-full bg-[#18b660] text-white font-bold text-sm shadow-sm"
            >
              Deposit
            </Link>
          </div>
        </div>
      </div>

      <div className="px-3 space-y-3">
        {/* Marquee Notice */}
        <div className="bg-[#2e2e2e] rounded-full px-3 py-1.5 flex items-center justify-between text-xs shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <Volume2 className="w-4 h-4 text-[#ff9801] shrink-0" />
            <span className="truncate text-white/85">{announcement}</span>
          </div>
          <Link
            href="/rewards"
            className="px-3 py-0.5 rounded-full zanthium-orange-gradient text-white text-[11px] font-semibold shrink-0"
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
    </div>
  );
}
