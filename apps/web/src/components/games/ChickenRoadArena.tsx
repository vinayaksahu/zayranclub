"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Flame, ShieldCheck, Egg, Footprints, Coins, Minus, Plus } from "lucide-react";
import { GameArenaShell, useSyncedGameMeta } from "./GameArenaShell";
import { gameAudio } from "@/lib/game-audio";
import {
  creditGameBalance,
  debitGameWager,
  loadZayranStore,
  recordGameSettlement,
} from "@/lib/zayran-store";

type Difficulty = "EASY" | "MEDIUM" | "HARD" | "DAREDEVIL";

const PROFILES: Record<Difficulty, { label: string; lanes: number; hazardChance: number; badge: string }> = {
  EASY: { label: "Easy", lanes: 24, hazardChance: 1 / 25, badge: "1/25" },
  MEDIUM: { label: "Medium", lanes: 22, hazardChance: 3 / 25, badge: "3/25" },
  HARD: { label: "Hard", lanes: 20, hazardChance: 5 / 25, badge: "5/25" },
  DAREDEVIL: { label: "Daredevil", lanes: 15, hazardChance: 10 / 25, badge: "10/25" },
};

const PRESETS = [10, 50, 100, 500, 1000];

function calcStepMultiplier(difficulty: Difficulty, step: number, rtpPct: number): number {
  if (step <= 0) return 1;
  const p = PROFILES[difficulty];
  const safeProb = 1 - p.hazardChance;
  const rtp = Math.min(0.995, Math.max(0.8, rtpPct / 100));
  return Number(Math.max(1.01, Math.min(rtp / Math.pow(safeProb, step), 100000)).toFixed(2));
}

function cryptoRandomFloat(): number {
  const arr = new Uint32Array(1);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(arr);
  } else {
    arr[0] = Math.floor(Math.random() * 2 ** 32);
  }
  return arr[0] / 2 ** 32;
}

function generateHashHex(): string {
  const bytes = new Uint8Array(12);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function ChickenMascot({ burned, hopping }: { burned: boolean; hopping: boolean }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`w-12 h-12 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] transition-transform duration-200 ${
        hopping ? "-translate-y-4 scale-110" : burned ? "scale-95 rotate-12" : "translate-y-0"
      }`}
      aria-hidden="true"
    >
      {/* Legs */}
      <path
        d="M25 50 L25 58 M22 58 L28 58 M39 50 L39 58 M36 58 L42 58"
        stroke={burned ? "#444" : "#f59e0b"}
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Comb crest */}
      <path
        d="M24 16 C24 9 31 8 33 14 C35 7 43 9 41 16"
        fill={burned ? "#7f1d1d" : "#ef4444"}
      />
      {/* Body */}
      <ellipse
        cx="32"
        cy="34"
        rx="18"
        ry="19"
        fill={burned ? "#52525b" : "#fffaf0"}
        stroke={burned ? "#27272a" : "#e5e7eb"}
        strokeWidth="2"
      />
      {/* Wing */}
      <ellipse
        cx="22"
        cy="37"
        rx="7"
        ry="9"
        fill={burned ? "#3f3f46" : "#fde68a"}
        transform="rotate(-14 22 37)"
      />
      {/* Eyes */}
      {burned ? (
        <g stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
          <path d="M29 25 L34 30 M34 25 L29 30" />
          <path d="M39 25 L44 30 M44 25 L39 30" />
        </g>
      ) : (
        <>
          <circle cx="33" cy="27" r="3" fill="#18181b" />
          <circle cx="34" cy="26" r="1" fill="#fff" />
          <circle cx="42" cy="27" r="2.6" fill="#18181b" />
          <circle cx="43" cy="26" r="0.9" fill="#fff" />
        </>
      )}
      {/* Beak */}
      <polygon points="44,30 56,33 44,37" fill="#f59e0b" />
      {/* Wattle */}
      <ellipse cx="45" cy="39" rx="3" ry="4" fill="#ef4444" />
    </svg>
  );
}

export function ChickenRoadArena() {
  const meta = useSyncedGameMeta("CHICKEN_ROAD", {
    name: "Chicken Road",
    minWager: 10,
    maxWager: 15000,
    rtp: 97.0,
    houseEdge: 3.0,
  });

  const [difficulty, setDifficulty] = useState<Difficulty>("EASY");
  const [wagerInput, setWagerInput] = useState("100");
  const [status, setStatus] = useState<"IDLE" | "PLAYING" | "WON" | "BURNED">("IDLE");
  const [currentLane, setCurrentLane] = useState(0);
  const [activeWager, setActiveWager] = useState(0);
  const [trapLane, setTrapLane] = useState<number | null>(null);
  const [revealedTrap, setRevealedTrap] = useState<number | null>(null);
  const [roundHash, setRoundHash] = useState("");
  const [roundNumber, setRoundNumber] = useState("");
  const [hopping, setHopping] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: "win" | "loss" } | null>(null);
  const [historyTick, setHistoryTick] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const trackRef = useRef<HTMLDivElement | null>(null);

  const profile = PROFILES[difficulty];
  const multipliers = useMemo(
    () => Array.from({ length: profile.lanes }, (_, i) => calcStepMultiplier(difficulty, i + 1, meta.rtp)),
    [difficulty, meta.rtp, profile.lanes]
  );

  const currentMult = currentLane > 0 ? multipliers[currentLane - 1] : 1.0;
  const nextMult = currentLane < profile.lanes ? multipliers[currentLane] : currentMult;
  const potentialWin = Number((activeWager * currentMult).toFixed(2));

  const showToast = useCallback((text: string, tone: "win" | "loss") => {
    setToast({ text, tone });
    setTimeout(() => setToast(null), 2400);
  }, []);

  // Keep current lane centered
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const laneWidth = 88;
    const targetLeft = Math.max(0, currentLane * laneWidth - el.clientWidth / 2 + laneWidth * 0.65);
    el.scrollTo({ left: targetLeft, behavior: "smooth" });
  }, [currentLane, status]);

  const clampWager = (raw: string) => {
    const n = Number(raw);
    if (!Number.isFinite(n)) return meta.minWager;
    return Number(Math.max(meta.minWager, Math.min(meta.maxWager, n)).toFixed(2));
  };

  const startGame = useCallback(() => {
    if (!meta.isActive) {
      showToast("Room is paused by admin", "loss");
      return;
    }
    const wager = clampWager(wagerInput);
    const deb = debitGameWager(wager);
    if (!deb.ok) {
      showToast(deb.error || "Insufficient balance", "loss");
      return;
    }

    // Determine trap lane using CSPRNG
    let firstTrap: number | null = null;
    for (let lane = 1; lane <= profile.lanes; lane++) {
      if (cryptoRandomFloat() < profile.hazardChance) {
        firstTrap = lane;
        break;
      }
    }

    setWagerInput(String(wager));
    setActiveWager(wager);
    setTrapLane(firstTrap);
    setRevealedTrap(null);
    setCurrentLane(0);
    setRoundHash(generateHashHex());
    setRoundNumber(String(Date.now()).slice(-11));
    setStatus("PLAYING");
    gameAudio.click();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.isActive, meta.minWager, meta.maxWager, profile.hazardChance, profile.lanes, wagerInput]);

  const cashOut = useCallback(
    (overrideLane?: number) => {
      if (status !== "PLAYING") return;
      const lane = overrideLane ?? currentLane;
      if (lane <= 0) return;
      const mult = multipliers[lane - 1];
      const payout = Number((activeWager * mult).toFixed(2));
      creditGameBalance(payout);
      recordGameSettlement({
        gameType: "CHICKEN_ROAD",
        gameName: meta.name,
        wager: activeWager,
        payout,
        multiplier: mult,
        choice: `${profile.label} • Cleared ${lane}/${profile.lanes} lanes`,
        outcomeHash: roundHash,
        roundNumber,
      });
      setStatus("WON");
      setHistoryTick((t) => t + 1);
      gameAudio.cashout();
      showToast(`Golden Win! ${mult.toFixed(2)}x (+${meta.currency}${payout.toFixed(2)})`, "win");
    },
    [activeWager, currentLane, meta.currency, meta.name, multipliers, profile.label, profile.lanes, roundHash, roundNumber, showToast, status]
  );

  const stepForward = useCallback(() => {
    if (status !== "PLAYING") return;
    const targetLane = currentLane + 1;
    setHopping(true);
    setTimeout(() => setHopping(false), 220);

    if (trapLane === targetLane) {
      setCurrentLane(targetLane);
      setRevealedTrap(targetLane);
      setStatus("BURNED");
      recordGameSettlement({
        gameType: "CHICKEN_ROAD",
        gameName: meta.name,
        wager: activeWager,
        payout: 0,
        multiplier: 0,
        choice: `${profile.label} • Flame trap at lane ${targetLane}`,
        outcomeHash: roundHash,
        roundNumber,
      });
      setHistoryTick((t) => t + 1);
      gameAudio.burn();
      showToast(`Flame trap on lane #${targetLane}!`, "loss");
      return;
    }

    setCurrentLane(targetLane);
    gameAudio.hop();

    if (targetLane >= profile.lanes) {
      const mult = multipliers[profile.lanes - 1];
      const payout = Number((activeWager * mult).toFixed(2));
      creditGameBalance(payout);
      recordGameSettlement({
        gameType: "CHICKEN_ROAD",
        gameName: meta.name,
        wager: activeWager,
        payout,
        multiplier: mult,
        choice: `${profile.label} • Golden Egg Finish (${profile.lanes}/${profile.lanes})`,
        outcomeHash: roundHash,
        roundNumber,
      });
      setStatus("WON");
      setHistoryTick((t) => t + 1);
      gameAudio.cashout();
      showToast(`Golden Egg! ${mult.toFixed(2)}x (+${meta.currency}${payout.toFixed(2)})`, "win");
    }
  }, [activeWager, currentLane, meta.currency, meta.name, multipliers, profile.label, profile.lanes, roundHash, roundNumber, showToast, status, trapLane]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (status === "PLAYING" && (e.key === " " || e.key === "ArrowRight")) {
        e.preventDefault();
        stepForward();
      } else if (status === "PLAYING" && (e.key === "c" || e.key === "C")) {
        cashOut();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cashOut, status, stepForward]);

  const myBets = useMemo(() => {
    if (!mounted) return [];
    try {
      void historyTick;
      return loadZayranStore().gameHistory.filter((h) => h.gameType === "CHICKEN_ROAD").slice(0, 10);
    } catch {
      return [];
    }
  }, [historyTick, mounted]);

  return (
    <GameArenaShell
      title="CHICKEN ROAD"
      subtitle={`${profile.label} • ${profile.badge} Risk • RTP ${meta.rtp}%`}
      accentClass="text-[#fbbf24]"
      bgClass="bg-[#181a24]"
      balance={meta.balance}
      currency={meta.currency}
      isActive={meta.isActive}
      lastHash={roundHash}
      rulesLines={[
        "Choose a wager and difficulty mode (Easy, Medium, Hard, or Daredevil).",
        "Press Go to hop across one lane at a time. Each safe lane boosts your multiplier.",
        "Cash out anytime to lock in your winnings, or reach the Golden Egg at the finish line.",
        "If a flame grate triggers on the next lane, the round ends immediately.",
      ]}
    >
      {/* Top Stats Banner */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-[#232636] border border-white/10 p-2 text-center">
          <div className="text-[10px] text-white/50 font-semibold">Lane</div>
          <div className="text-sm font-black tabular-nums text-white">
            {currentLane}/{profile.lanes}
          </div>
        </div>
        <div className="rounded-xl bg-[#232636] border border-white/10 p-2 text-center">
          <div className="text-[10px] text-white/50 font-semibold">Current</div>
          <div className="text-sm font-black tabular-nums text-amber-300">
            {currentMult.toFixed(2)}x
          </div>
        </div>
        <div className="rounded-xl bg-[#232636] border border-white/10 p-2 text-center">
          <div className="text-[10px] text-white/50 font-semibold">Next Step</div>
          <div className="text-sm font-black tabular-nums text-emerald-300">
            {nextMult.toFixed(2)}x
          </div>
        </div>
      </div>

      {/* Horizontal Scrolling Asphalt Tunnel Arena */}
      <div className="relative rounded-2xl overflow-hidden border border-amber-400/25 bg-[#12131b] shadow-inner">
        {toast && (
          <div
            className={`absolute top-2.5 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold shadow-lg whitespace-nowrap ${
              toast.tone === "win" ? "bg-emerald-500 text-white" : "bg-rose-600 text-white"
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* Overhead Tunnel Light Strip */}
        <div className="h-3 bg-gradient-to-b from-amber-500/20 to-transparent border-b border-white/10" />

        <div
          ref={trackRef}
          className="overflow-x-auto px-2 py-5 flex items-end gap-1.5 scroll-smooth"
          style={{
            backgroundImage:
              "linear-gradient(180deg, #1b1d29 0%, #2b2f3f 35%, #232736 100%)",
          }}
        >
          {/* Start Curb */}
          <div className="w-[82px] shrink-0 h-[185px] rounded-xl bg-gradient-to-b from-[#3b3f52] to-[#272a38] border border-white/15 flex flex-col items-center justify-between p-2 relative">
            <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-200/80">
              Start
            </span>
            <div className="flex flex-col items-center justify-end h-20">
              {currentLane === 0 && <ChickenMascot burned={false} hopping={hopping} />}
            </div>
            <div className="w-full h-2 rounded-full bg-amber-400/40" />
          </div>

          {/* Road Lanes */}
          {multipliers.map((mult, idx) => {
            const laneNum = idx + 1;
            const isCleared = laneNum < currentLane || (status === "WON" && laneNum <= currentLane);
            const isCurrent = laneNum === currentLane;
            const isTrapHere = revealedTrap === laneNum;
            const isNext = status === "PLAYING" && laneNum === currentLane + 1;

            return (
              <div
                key={laneNum}
                className={`w-[82px] shrink-0 h-[185px] rounded-xl border-x border-dashed flex flex-col items-center justify-between p-2 relative transition-colors ${
                  isTrapHere
                    ? "bg-gradient-to-b from-rose-950/90 to-orange-950/80 border-orange-500/70"
                    : isCleared
                    ? "bg-gradient-to-b from-emerald-950/70 to-[#1f2630] border-emerald-400/40"
                    : isNext
                    ? "bg-gradient-to-b from-amber-500/15 to-[#252938] border-amber-300/60"
                    : "bg-[#222532] border-white/15"
                }`}
              >
                {/* Lane Header */}
                <span className="text-[9px] font-bold text-white/40">#{laneNum}</span>

                {/* Safety Bar on cleared lane */}
                {isCleared && !isTrapHere && (
                  <div className="absolute top-6 inset-x-2 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]" />
                )}

                {/* Flame Trap Visual */}
                <div className="h-16 flex flex-col items-center justify-end relative">
                  {isTrapHere && (
                    <div className="absolute inset-0 flex items-center justify-center animate-pulse">
                      <Flame className="w-12 h-12 text-orange-400 fill-rose-500/80 drop-shadow-[0_0_16px_rgba(251,146,60,0.9)]" />
                    </div>
                  )}
                  {isCurrent && (
                    <div className="relative z-10">
                      <ChickenMascot burned={isTrapHere} hopping={hopping} />
                    </div>
                  )}
                </div>

                {/* Multiplier Grate Pad */}
                <div
                  className={`w-full py-2 rounded-full border-2 text-center font-black text-[11px] tabular-nums shadow-md transition ${
                    isTrapHere
                      ? "bg-rose-600/80 border-orange-300 text-white"
                      : isCleared
                      ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                      : isNext
                      ? "bg-amber-400 border-amber-100 text-black shadow-[0_0_16px_rgba(251,191,36,0.5)]"
                      : "bg-[#313649] border-white/20 text-white/90"
                  }`}
                >
                  {mult >= 100 ? `${mult.toFixed(0)}x` : `${mult.toFixed(2)}x`}
                </div>
              </div>
            );
          })}

          {/* Golden Egg Finish */}
          <div className="w-[90px] shrink-0 h-[185px] rounded-xl bg-gradient-to-b from-amber-500/35 to-amber-900/30 border border-amber-300/60 flex flex-col items-center justify-between p-2">
            <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-200">
              Goal
            </span>
            <Egg className="w-11 h-11 text-amber-300 fill-amber-200/80 drop-shadow-[0_0_14px_rgba(251,191,36,0.7)]" />
            <div className="text-[10px] font-black text-amber-200 tabular-nums">
              {multipliers[multipliers.length - 1].toFixed(0)}x
            </div>
          </div>
        </div>

        {/* Road Shoulder Strip */}
        <div className="h-2.5 bg-gradient-to-r from-amber-400/50 via-amber-400/20 to-amber-400/50" />
      </div>

      {/* Controls Panel */}
      <div className="rounded-2xl bg-[#212433] border border-white/10 p-3 space-y-3">
        {/* Difficulty Selector */}
        <div className="grid grid-cols-4 gap-1.5">
          {(Object.keys(PROFILES) as Difficulty[]).map((key) => {
            const p = PROFILES[key];
            const active = difficulty === key;
            return (
              <button
                key={key}
                type="button"
                disabled={status === "PLAYING"}
                onClick={() => {
                  setDifficulty(key);
                  gameAudio.click();
                }}
                className={`py-2 px-1 rounded-xl text-[10px] font-extrabold border transition disabled:opacity-60 ${
                  active
                    ? "bg-amber-400 text-black border-amber-200 shadow"
                    : "bg-black/30 text-white/75 border-white/10 hover:bg-white/10"
                }`}
              >
                <div>{p.label}</div>
                <div className={`text-[9px] ${active ? "text-black/70" : "text-white/40"}`}>
                  {p.badge}
                </div>
              </button>
            );
          })}
        </div>

        {/* Wager Input */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-white/55">
            <span className="font-semibold">Wager Amount</span>
            <span>
              Min {meta.currency}
              {meta.minWager} • Max {meta.currency}
              {meta.maxWager.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex items-center gap-2 bg-black/45 border border-white/10 rounded-full px-1.5 py-1.5">
            <button
              type="button"
              disabled={status === "PLAYING"}
              onClick={() => setWagerInput(String(Math.max(meta.minWager, clampWager(wagerInput) - 10)))}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center disabled:opacity-40"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <input
              type="number"
              disabled={status === "PLAYING"}
              min={meta.minWager}
              max={meta.maxWager}
              value={wagerInput}
              onChange={(e) => setWagerInput(e.target.value)}
              className="w-full bg-transparent text-center text-base font-black tabular-nums focus:outline-none disabled:opacity-70"
            />
            <button
              type="button"
              disabled={status === "PLAYING"}
              onClick={() => setWagerInput(String(Math.min(meta.maxWager, clampWager(wagerInput) + 10)))}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {PRESETS.map((amt) => (
              <button
                key={amt}
                type="button"
                disabled={status === "PLAYING"}
                onClick={() => setWagerInput(String(Math.min(meta.maxWager, Math.max(meta.minWager, amt))))}
                className="py-1 rounded-full bg-white/8 hover:bg-white/15 text-[10px] font-bold tabular-nums disabled:opacity-40"
              >
                {meta.currency}
                {amt}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        {status === "PLAYING" ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={currentLane <= 0}
              onClick={() => cashOut()}
              className="py-3 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-black font-black flex flex-col items-center justify-center shadow-[0_4px_16px_rgba(251,191,36,0.35)] disabled:opacity-40"
            >
              <span className="text-[10px] uppercase tracking-wider flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" /> Cash Out
              </span>
              <span className="text-base tabular-nums">
                {meta.currency}
                {potentialWin.toFixed(2)}
              </span>
            </button>
            <button
              type="button"
              onClick={stepForward}
              className="py-3 rounded-xl bg-gradient-to-b from-[#28c85a] to-[#16913d] text-white font-black flex flex-col items-center justify-center shadow-[0_4px_16px_rgba(40,200,90,0.4)] active:scale-[0.98] transition"
            >
              <span className="text-[10px] uppercase tracking-wider flex items-center gap-1">
                <Footprints className="w-3.5 h-3.5" /> Go Next
              </span>
              <span className="text-base tabular-nums">{nextMult.toFixed(2)}x</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={startGame}
            className="w-full py-3.5 rounded-xl bg-gradient-to-b from-[#28c85a] to-[#158c3a] hover:brightness-110 active:scale-[0.98] transition text-white font-black text-base uppercase tracking-wider shadow-[0_4px_18px_rgba(40,200,90,0.4)]"
          >
            {status === "IDLE" ? "Play" : "Play Again"}
          </button>
        )}

        <div className="flex items-center justify-between text-[10px] text-white/40 font-mono pt-1 border-t border-white/10">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            {roundHash ? `#${roundHash.slice(0, 12)}` : "CSPRNG Ready"}
          </span>
          <span>Space = Hop • C = Cash Out</span>
        </div>
      </div>

      {/* Recent Rounds */}
      <div className="bg-[#212433] border border-white/10 rounded-2xl p-2.5 space-y-1.5">
        <div className="text-xs font-bold text-white/85 px-1">Recent Runs</div>
        {myBets.length === 0 ? (
          <div className="text-[11px] text-white/40 text-center py-3">No Chicken Road runs yet.</div>
        ) : (
          myBets.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.04] text-[11px]"
            >
              <div className="min-w-0 pr-2">
                <div className="font-semibold text-white/90 truncate">{b.choice}</div>
                <div className="text-[10px] text-white/45">
                  Bet {meta.currency}
                  {b.wager.toFixed(2)} • #{b.roundNumber}
                </div>
              </div>
              <span
                className={`font-extrabold tabular-nums shrink-0 ${
                  b.isWin ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {b.isWin ? `+${meta.currency}${b.payout.toFixed(2)}` : `-${meta.currency}${b.wager.toFixed(2)}`}
              </span>
            </div>
          ))
        )}
      </div>
    </GameArenaShell>
  );
}
