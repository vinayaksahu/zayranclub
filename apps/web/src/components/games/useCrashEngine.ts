"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gameAudio } from "@/lib/game-audio";
import {
  GameType,
  creditGameBalance,
  debitGameWager,
  loadZayranStore,
  recordGameSettlement,
  refundGameWager,
} from "@/lib/zayran-store";

export type CrashPhase = "WAITING" | "RUNNING" | "CRASHED";

export interface BetSlotState {
  id: 0 | 1;
  wagerInput: string;
  mode: "MANUAL" | "AUTO";
  autoBet: boolean;
  autoCashoutEnabled: boolean;
  autoCashoutTarget: string;
  status: "IDLE" | "QUEUED" | "ACTIVE" | "CASHED_OUT";
  activeWager: number;
  cashoutMultiplier: number | null;
  payout: number;
}

export interface DemoBetFeedRow {
  id: string;
  player: string;
  bet: number;
  cashout: number | null;
  win: number | null;
  isUser?: boolean;
}

export interface CrashRoundToast {
  id: number;
  text: string;
  tone: "win" | "loss" | "info";
}

const DEMO_PLAYERS = [
  "ar***92",
  "zo***14",
  "vi***77",
  "ka***03",
  "ra***58",
  "me***41",
  "de***29",
  "sa***86",
  "ni***64",
  "ro***11",
  "fa***50",
  "ta***37",
];

function cryptoCrashPoint(houseEdgePct: number, maxCap: number): number {
  const arr = new Uint32Array(1);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(arr);
  } else {
    arr[0] = Math.floor(Math.random() * 2 ** 32);
  }
  const h = arr[0];
  const e = 2 ** 32;
  const rtpFactor = Math.max(80, Math.min(99.5, 100 - houseEdgePct));
  const raw = Math.floor((rtpFactor * e - h) / Math.max(1, e - h)) / 100;
  return Number(Math.max(1.0, Math.min(raw, maxCap)).toFixed(2));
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

function multiplierAtElapsed(elapsedSec: number): number {
  const raw = Math.exp(0.088 * Math.pow(Math.max(0, elapsedSec), 1.24));
  return Number(Math.max(1.0, raw).toFixed(2));
}

function generateDemoFeed(): DemoBetFeedRow[] {
  const count = 8;
  const picks = [...DEMO_PLAYERS].sort(() => Math.random() - 0.5).slice(0, count);
  return picks.map((p, idx) => {
    const bet = [50, 100, 200, 250, 500, 1000, 1500, 2000][Math.floor(Math.random() * 8)];
    return { id: `demo-${idx}-${Date.now()}`, player: p, bet, cashout: null, win: null };
  });
}

function initialSlot(id: 0 | 1, defaultBet: number): BetSlotState {
  return {
    id,
    wagerInput: String(defaultBet),
    mode: "MANUAL",
    autoBet: false,
    autoCashoutEnabled: false,
    autoCashoutTarget: "2.00",
    status: "IDLE",
    activeWager: 0,
    cashoutMultiplier: null,
    payout: 0,
  };
}

interface UseCrashEngineOptions {
  gameType: GameType;
  gameName: string;
  minWager: number;
  maxWager: number;
  houseEdge: number;
  maxCap?: number;
  countdownSec?: number;
  isActive: boolean;
  seedHistory: number[];
}

export function useCrashEngine({
  gameType,
  gameName,
  minWager,
  maxWager,
  houseEdge,
  maxCap = 500,
  countdownSec = 5,
  isActive,
  seedHistory,
}: UseCrashEngineOptions) {
  const [phase, setPhase] = useState<CrashPhase>("WAITING");
  const [multiplier, setMultiplier] = useState(1.0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [countdown, setCountdown] = useState(countdownSec);
  const [history, setHistory] = useState<number[]>(seedHistory);
  const [roundHash, setRoundHash] = useState<string>("");
  const [roundNumber, setRoundNumber] = useState<string>("");
  const [slots, setSlots] = useState<[BetSlotState, BetSlotState]>([
    initialSlot(0, 100),
    initialSlot(1, 200),
  ]);
  const [feed, setFeed] = useState<DemoBetFeedRow[]>([]);
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState<CrashRoundToast | null>(null);
  const [crashPointDisplay, setCrashPointDisplay] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const phaseRef = useRef<CrashPhase>("WAITING");
  const slotsRef = useRef<[BetSlotState, BetSlotState]>(slots);
  const crashTargetRef = useRef<number>(2.5);
  const multRef = useRef<number>(1.0);
  const roundHashRef = useRef<string>("");
  const roundNumberRef = useRef<string>("");
  const activeRef = useRef<boolean>(isActive);
  const metaRef = useRef({ gameType, gameName, minWager, maxWager, houseEdge, maxCap, countdownSec });

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    metaRef.current = { gameType, gameName, minWager, maxWager, houseEdge, maxCap, countdownSec };
  }, [gameType, gameName, minWager, maxWager, houseEdge, maxCap, countdownSec]);

  useEffect(() => {
    slotsRef.current = slots;
  }, [slots]);

  const showToast = useCallback((text: string, tone: "win" | "loss" | "info") => {
    const id = Date.now() + Math.random();
    setToast({ id, text, tone });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 2600);
  }, []);

  const updateSlotConfig = useCallback(
    (slotId: 0 | 1, patch: Partial<Pick<BetSlotState, "wagerInput" | "mode" | "autoBet" | "autoCashoutEnabled" | "autoCashoutTarget">>) => {
      setSlots((prev) => {
        const next: [BetSlotState, BetSlotState] = [{ ...prev[0] }, { ...prev[1] }];
        next[slotId] = { ...next[slotId], ...patch };
        return next;
      });
    },
    []
  );

  const clampWager = useCallback((raw: string): number => {
    const n = Number(raw);
    if (!Number.isFinite(n)) return metaRef.current.minWager;
    return Number(Math.max(metaRef.current.minWager, Math.min(metaRef.current.maxWager, n)).toFixed(2));
  }, []);

  const placeOrQueueBet = useCallback(
    (slotId: 0 | 1) => {
      if (!activeRef.current) {
        showToast("Room is paused by admin", "loss");
        return;
      }
      const slot = slotsRef.current[slotId];
      if (slot.status !== "IDLE") return;
      const wager = clampWager(slot.wagerInput);
      const res = debitGameWager(wager);
      if (!res.ok) {
        showToast(res.error || "Insufficient balance", "loss");
        return;
      }
      gameAudio.click();
      setSlots((prev) => {
        const next: [BetSlotState, BetSlotState] = [{ ...prev[0] }, { ...prev[1] }];
        next[slotId] = {
          ...next[slotId],
          wagerInput: String(wager),
          status: "QUEUED",
          activeWager: wager,
          cashoutMultiplier: null,
          payout: 0,
        };
        return next;
      });
    },
    [clampWager, showToast]
  );

  const cancelBet = useCallback(
    (slotId: 0 | 1) => {
      const slot = slotsRef.current[slotId];
      if (slot.status !== "QUEUED") return;
      refundGameWager(slot.activeWager);
      gameAudio.click();
      setSlots((prev) => {
        const next: [BetSlotState, BetSlotState] = [{ ...prev[0] }, { ...prev[1] }];
        next[slotId] = {
          ...next[slotId],
          status: "IDLE",
          activeWager: 0,
          cashoutMultiplier: null,
          payout: 0,
        };
        return next;
      });
    },
    []
  );

  const cashoutSlot = useCallback(
    (slotId: 0 | 1, overrideMult?: number) => {
      if (phaseRef.current !== "RUNNING") return;
      const slot = slotsRef.current[slotId];
      if (slot.status !== "ACTIVE") return;
      const targetMult = Math.max(1.0, Number((overrideMult ?? multRef.current).toFixed(2)));
      const payout = Number((slot.activeWager * targetMult).toFixed(2));
      creditGameBalance(payout);
      recordGameSettlement({
        gameType: metaRef.current.gameType,
        gameName: metaRef.current.gameName,
        wager: slot.activeWager,
        payout,
        multiplier: targetMult,
        choice: `Slot ${slotId + 1} Cashout @ ${targetMult.toFixed(2)}x`,
        outcomeHash: roundHashRef.current,
        roundNumber: roundNumberRef.current,
      });
      gameAudio.cashout();
      showToast(`Cashed out @ ${targetMult.toFixed(2)}x (+₹${payout.toFixed(2)})`, "win");
      setSlots((prev) => {
        const next: [BetSlotState, BetSlotState] = [{ ...prev[0] }, { ...prev[1] }];
        next[slotId] = {
          ...next[slotId],
          status: "CASHED_OUT",
          cashoutMultiplier: targetMult,
          payout,
        };
        return next;
      });
    },
    [showToast]
  );

  // Main deterministic round loop
  useEffect(() => {
    let cancelled = false;
    let rafId = 0;
    let waitInterval = 0;
    let crashTimeout = 0;

    const enterWaiting = () => {
      if (cancelled) return;
      phaseRef.current = "WAITING";
      setPhase("WAITING");
      setMultiplier(1.0);
      multRef.current = 1.0;
      setElapsedSec(0);
      setCrashPointDisplay(null);
      setFeed(generateDemoFeed());
      const startAt = performance.now();
      const totalMs = metaRef.current.countdownSec * 1000;
      setCountdown(metaRef.current.countdownSec);

      // Process auto-bet slots & reset prior round finished slots
      setSlots((prev) => {
        const next: [BetSlotState, BetSlotState] = [{ ...prev[0] }, { ...prev[1] }];
        for (const id of [0, 1] as const) {
          const s = next[id];
          if (s.status === "CASHED_OUT" || s.status === "ACTIVE") {
            next[id] = { ...s, status: "IDLE", activeWager: 0, cashoutMultiplier: null, payout: 0 };
          }
          if (next[id].status === "IDLE" && next[id].autoBet && activeRef.current) {
            const w = clampWager(next[id].wagerInput);
            const res = debitGameWager(w);
            if (res.ok) {
              next[id] = {
                ...next[id],
                wagerInput: String(w),
                status: "QUEUED",
                activeWager: w,
                cashoutMultiplier: null,
                payout: 0,
              };
            }
          }
        }
        return next;
      });

      waitInterval = window.setInterval(() => {
        const rem = Math.max(0, (totalMs - (performance.now() - startAt)) / 1000);
        setCountdown(Number(rem.toFixed(1)));
        if (rem <= 0) {
          window.clearInterval(waitInterval);
          enterRunning();
        }
      }, 60);
    };

    const enterRunning = () => {
      if (cancelled) return;
      const hash = generateHashHex();
      const rNum = String(Date.now()).slice(-11);
      const target = cryptoCrashPoint(metaRef.current.houseEdge, metaRef.current.maxCap);
      roundHashRef.current = hash;
      roundNumberRef.current = rNum;
      crashTargetRef.current = target;
      setRoundHash(hash);
      setRoundNumber(rNum);
      phaseRef.current = "RUNNING";
      setPhase("RUNNING");
      setMultiplier(1.0);
      multRef.current = 1.0;
      setElapsedSec(0);
      gameAudio.takeoff();

      // Activate queued bets
      setSlots((prev) => {
        const next: [BetSlotState, BetSlotState] = [{ ...prev[0] }, { ...prev[1] }];
        for (const id of [0, 1] as const) {
          if (next[id].status === "QUEUED") {
            next[id] = { ...next[id], status: "ACTIVE" };
          }
        }
        return next;
      });

      const startAt = performance.now();
      let lastDemoTick = 0;

      const tick = (now: number) => {
        if (cancelled || phaseRef.current !== "RUNNING") return;
        const sec = Math.max(0, (now - startAt) / 1000);
        const curr = multiplierAtElapsed(sec);

        if (curr >= crashTargetRef.current) {
          enterCrashed(crashTargetRef.current, sec);
          return;
        }

        multRef.current = curr;
        setMultiplier(curr);
        setElapsedSec(sec);

        // Auto-cashout evaluation
        for (const id of [0, 1] as const) {
          const s = slotsRef.current[id];
          if (s.status === "ACTIVE" && s.autoCashoutEnabled) {
            const targetAuto = Math.max(1.01, Number(s.autoCashoutTarget) || 2.0);
            if (curr >= targetAuto) {
              cashoutSlot(id, targetAuto);
            }
          }
        }

        // Occasionally mark demo rows cashed out
        if (now - lastDemoTick > 420) {
          lastDemoTick = now;
          setFeed((prev) =>
            prev.map((row) => {
              if (row.cashout !== null) return row;
              if (Math.random() < 0.14 && curr >= 1.15) {
                return {
                  ...row,
                  cashout: curr,
                  win: Number((row.bet * curr).toFixed(2)),
                };
              }
              return row;
            })
          );
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const enterCrashed = (finalMult: number, finalSec: number) => {
      if (cancelled) return;
      phaseRef.current = "CRASHED";
      multRef.current = finalMult;
      setMultiplier(finalMult);
      setElapsedSec(finalSec);
      setCrashPointDisplay(finalMult);
      setPhase("CRASHED");
      setHistory((prev) => [finalMult, ...prev.slice(0, 29)]);
      gameAudio.crash();

      // Settle any un-cashed active bets as losses
      const currSlots = slotsRef.current;
      let anyLost = false;
      for (const id of [0, 1] as const) {
        const s = currSlots[id];
        if (s.status === "ACTIVE") {
          anyLost = true;
          recordGameSettlement({
            gameType: metaRef.current.gameType,
            gameName: metaRef.current.gameName,
            wager: s.activeWager,
            payout: 0,
            multiplier: 0,
            choice: `Slot ${id + 1} Flew @ ${finalMult.toFixed(2)}x`,
            outcomeHash: roundHashRef.current,
            roundNumber: roundNumberRef.current,
          });
        }
      }
      if (anyLost) {
        showToast(`Flew away @ ${finalMult.toFixed(2)}x`, "loss");
      }
      setSlots((prev) => {
        const next: [BetSlotState, BetSlotState] = [{ ...prev[0] }, { ...prev[1] }];
        for (const id of [0, 1] as const) {
          if (next[id].status === "ACTIVE") {
            next[id] = { ...next[id], status: "IDLE", activeWager: 0, cashoutMultiplier: null, payout: 0 };
          }
        }
        return next;
      });

      crashTimeout = window.setTimeout(enterWaiting, 2600);
    };

    enterWaiting();

    return () => {
      cancelled = true;
      window.clearInterval(waitInterval);
      window.clearTimeout(crashTimeout);
      window.cancelAnimationFrame(rafId);
      // Refund queued bets on unmount so funds never vanish when navigating away
      for (const id of [0, 1] as const) {
        if (slotsRef.current[id].status === "QUEUED" && slotsRef.current[id].activeWager > 0) {
          refundGameWager(slotsRef.current[id].activeWager);
        }
      }
    };
  }, [cashoutSlot, clampWager, showToast]);

  const myBets = (() => {
    if (!mounted) return [];
    try {
      const store = loadZayranStore();
      return store.gameHistory.filter((h) => h.gameType === gameType).slice(0, 18);
    } catch {
      return [];
    }
  })();

  return {
    phase,
    multiplier,
    elapsedSec,
    countdown,
    history,
    roundHash,
    roundNumber,
    slots,
    feed,
    myBets,
    toast,
    crashPointDisplay,
    updateSlotConfig,
    placeOrQueueBet,
    cancelBet,
    cashoutSlot,
  };
}
