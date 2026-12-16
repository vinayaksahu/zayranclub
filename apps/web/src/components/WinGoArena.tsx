"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Volume2,
  VolumeX,
  BookOpen,
  Check,
  Wallet,
  X,
  AlertTriangle,
} from "lucide-react";
import {
  WinGoBall,
  WinGoClockIcon,
  WinLossPopupData,
  WinLossTicketModal,
} from "@/components/WinGoGraphics";
import {
  getSessionUser,
  loadZayranStore,
  saveZayranStore,
} from "@/lib/zayran-store";

type IntervalVal = 0.5 | 1 | 3 | 5;
type BetChoice = number | "Green" | "Violet" | "Red" | "Big" | "Small";

interface GameRoundItem {
  period: string;
  winNumber: number;
}

interface MyBetItem {
  id: string;
  period: string;
  interval: IntervalVal;
  select: string;
  betAmount: number;
  quantity: number;
  status: "PENDING" | "WIN" | "LOSE";
  winNumber?: number;
  winAmount: number;
  charge: number;
  netWinAmount: number;
  dateTime: string;
}

const MODES: { value: IntervalVal; label: string; sec: number; code: string; drawsPerDay: number }[] = [
  { value: 0.5, label: "30 Sec", sec: 30, code: "58", drawsPerDay: 2880 },
  { value: 1, label: "1 Min", sec: 60, code: "10", drawsPerDay: 1440 },
  { value: 3, label: "3 Min", sec: 180, code: "30", drawsPerDay: 480 },
  { value: 5, label: "5 Min", sec: 300, code: "50", drawsPerDay: 288 },
];

const BALANCES = [1, 10, 100, 1000] as const;
const MULTIPLIERS = [1, 5, 10, 20, 50, 100] as const;
const WINGO_LOCAL_KEY = "zayran_wingo_local_v1";

function getWinColors(n: number): ("Green" | "Red" | "Violet")[] {
  if (n === 0) return ["Red", "Violet"];
  if (n === 5) return ["Green", "Violet"];
  if ([1, 3, 7, 9].includes(n)) return ["Green"];
  return ["Red"];
}

function getCurrentPeriodInfo(intervalSec: number, modeCode: string, nowMs: number) {
  const d = new Date(nowMs);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const startOfDay = new Date(yyyy, d.getMonth(), d.getDate()).getTime();
  const elapsedSec = Math.max(0, Math.floor((nowMs - startOfDay) / 1000));
  const roundIdx = Math.floor(elapsedSec / intervalSec) + 1;
  const secondsLeft = intervalSec - (elapsedSec % intervalSec);
  const period = `${yyyy}${mm}${dd}${modeCode}${String(roundIdx).padStart(4, "0")}`;
  return { period, secondsLeft, roundIdx };
}

function seedHistoryForMode(intervalSec: number, modeCode: string, nowMs: number): GameRoundItem[] {
  const { roundIdx } = getCurrentPeriodInfo(intervalSec, modeCode, nowMs);
  const d = new Date(nowMs);
  const prefix = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate()
  ).padStart(2, "0")}${modeCode}`;
  const seededNums = [8, 2, 7, 1, 4, 5, 0, 0, 3, 2, 6, 9, 4, 7, 1, 8, 5, 3, 2, 6, 9, 0, 4, 7, 1, 8, 3, 5, 2, 6];
  return seededNums.map((num, idx) => {
    const r = Math.max(1, roundIdx - 1 - idx);
    return {
      period: `${prefix}${String(r).padStart(4, "0")}`,
      winNumber: (num + (r % 3)) % 10,
    };
  });
}

function getChoiceTextColor(betOn: BetChoice | null): string {
  if (betOn === "Red" || betOn === 2 || betOn === 4 || betOn === 6 || betOn === 8) return "#fd565c";
  if (betOn === "Green" || betOn === 1 || betOn === 3 || betOn === 7 || betOn === 9) return "#40ad72";
  if (betOn === "Violet") return "#b659fe";
  if (betOn === "Big") return "#ffa82e";
  if (betOn === "Small") return "#6da7f4";
  return "#d9ac4f";
}

function getChoiceBadgeBg(select: string): string {
  const s = select.toUpperCase();
  if (s === "BIG") return "#ffa82e";
  if (s === "SMALL") return "#6da7f4";
  if (s === "GREEN" || ["1", "3", "7", "9"].includes(s)) return "#5cba47";
  if (s === "RED" || ["2", "4", "6", "8"].includes(s)) return "#fb4e4e";
  if (s === "VIOLET") return "#eb43dd";
  if (s === "0") return "linear-gradient(135deg, #fb4e4e 50%, #eb43dd 50%)";
  if (s === "5") return "linear-gradient(135deg, #5cba47 50%, #eb43dd 50%)";
  return "#d9ac4f";
}

function getChoiceShortLabel(select: string): string {
  const s = select.toUpperCase();
  if (s === "GREEN") return "G";
  if (s === "RED") return "R";
  if (s === "VIOLET") return "V";
  return s;
}

function formatOrderTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  } catch {
    return iso;
  }
}

export function WinGoArena() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialModeParam = searchParams.get("mode");
  const initialMode: IntervalVal =
    initialModeParam === "1" ? 1 : initialModeParam === "3" ? 3 : initialModeParam === "5" ? 5 : 0.5;

  const [mounted, setMounted] = useState(false);
  const [intervalVal, setIntervalVal] = useState<IntervalVal>(initialMode);
  const [balance, setBalance] = useState<number>(10000);
  const [announcement, setAnnouncement] = useState("ZAYRAN CLUB OFFICIAL • DEMO MODE");
  const [gamePaused, setGamePaused] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [refreshSpin, setRefreshSpin] = useState(false);

  // Per-mode history + bets (initialized cleanly after mount to avoid hydration mismatch)
  const [histories, setHistories] = useState<Record<IntervalVal, GameRoundItem[]>>({
    0.5: [],
    1: [],
    3: [],
    5: [],
  });
  const [myBets, setMyBets] = useState<MyBetItem[]>([]);
  const [nowMs, setNowMs] = useState<number>(0);

  // Betting states (exact Alpine store parity)
  const [betOn, setBetOn] = useState<BetChoice | null>(null);
  const [betBase, setBetBase] = useState<number>(1);
  const [betQty, setBetQty] = useState<number>(1);
  const [betAgreed, setBetAgreed] = useState<boolean>(true);
  const [randomHighlight, setRandomHighlight] = useState<number | null>(null);
  const [isRandomSpinning, setIsRandomSpinning] = useState(false);

  // Modals & Tabs
  const [activeTab, setActiveTab] = useState<"game" | "chart" | "my">("game");
  const [gamePage, setGamePage] = useState(1);
  const [chartPage, setChartPage] = useState(1);
  const [myPage, setMyPage] = useState(1);
  const [expandedBetId, setExpandedBetId] = useState<string | null>(null);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showPresaleRules, setShowPresaleRules] = useState(false);
  const [winLossModal, setWinLossModal] = useState<WinLossPopupData | null>(null);
  const [autoClosePopup, setAutoClosePopup] = useState(true);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartPointRefs = useRef<(HTMLDivElement | null)[]>([]);
  const myBetsRef = useRef<MyBetItem[]>([]);
  const settledKeysRef = useRef<Set<string>>(new Set());
  const balanceRef = useRef<number>(10000);
  const lastPeriodRef = useRef<Record<IntervalVal, string>>({
    0.5: "",
    1: "",
    3: "",
    5: "",
  });

  const activeMode = useMemo(
    () => MODES.find((m) => m.value === intervalVal) || MODES[0],
    [intervalVal]
  );

  const currentPeriodInfo = useMemo(
    () =>
      mounted && nowMs > 0
        ? getCurrentPeriodInfo(activeMode.sec, activeMode.code, nowMs)
        : { period: "----------------", secondsLeft: activeMode.sec, roundIdx: 0 },
    [mounted, activeMode.sec, activeMode.code, nowMs]
  );

  const isCalculating = mounted && currentPeriodInfo.secondsLeft <= 5;

  const showToast = useCallback((type: "success" | "error", msg: string) => {
    setToast({ type, msg });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Subtle WebAudio beep for last 5 seconds
  const playTick = useCallback(
    (finalTone = false) => {
      if (!soundOn || typeof window === "undefined") return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = finalTone ? 880 : 620;
        gain.gain.value = 0.04;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + (finalTone ? 0.14 : 0.06));
      } catch {
        // ignore audio context block
      }
    },
    [soundOn]
  );

  // Sync store & load persisted local WinGo bets/history on client mount
  useEffect(() => {
    const syncStore = () => {
      const store = loadZayranStore();
      const user = getSessionUser();
      if (user) {
        setBalance(user.balance);
        balanceRef.current = user.balance;
      } else {
        try {
          const guestBal = localStorage.getItem("zayran_guest_balance");
          if (guestBal) {
            const parsedBal = Number(guestBal);
            if (!Number.isNaN(parsedBal)) {
              setBalance(parsedBal);
              balanceRef.current = parsedBal;
            }
          }
        } catch {
          // ignore
        }
      }
      setAnnouncement(store.platform.marqueeAnnouncement);
      const matched = store.games.find((g) => g.slug === "big-small");
      setGamePaused(Boolean(matched && !matched.isActive));
    };
    syncStore();

    const now = Date.now();
    const initialHistories: Record<IntervalVal, GameRoundItem[]> = {
      0.5: seedHistoryForMode(30, "58", now),
      1: seedHistoryForMode(60, "10", now),
      3: seedHistoryForMode(180, "30", now),
      5: seedHistoryForMode(300, "50", now),
    };

    try {
      const raw = localStorage.getItem(WINGO_LOCAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          myBets?: MyBetItem[];
          histories?: Partial<Record<IntervalVal, GameRoundItem[]>>;
        };
        if (parsed.myBets && Array.isArray(parsed.myBets)) {
          setMyBets(parsed.myBets);
          myBetsRef.current = parsed.myBets;
        }
        if (parsed.histories) {
          setHistories({
            0.5: parsed.histories[0.5]?.length ? parsed.histories[0.5] : initialHistories[0.5],
            1: parsed.histories[1]?.length ? parsed.histories[1] : initialHistories[1],
            3: parsed.histories[3]?.length ? parsed.histories[3] : initialHistories[3],
            5: parsed.histories[5]?.length ? parsed.histories[5] : initialHistories[5],
          });
        } else {
          setHistories(initialHistories);
        }
      } else {
        setHistories(initialHistories);
      }
    } catch {
      setHistories(initialHistories);
    }

    setNowMs(now);
    setMounted(true);

    window.addEventListener("zayran-store-change", syncStore);
    window.addEventListener("zayran-auth-change", syncStore);
    return () => {
      window.removeEventListener("zayran-store-change", syncStore);
      window.removeEventListener("zayran-auth-change", syncStore);
    };
  }, []);

  // Persist WinGo local state
  useEffect(() => {
    if (!mounted) return;
    myBetsRef.current = myBets;
    try {
      localStorage.setItem(
        WINGO_LOCAL_KEY,
        JSON.stringify({
          myBets: myBets.slice(0, 60),
          histories,
        })
      );
    } catch {
      // ignore
    }
  }, [mounted, myBets, histories]);

  // Auto-hide bet modal during last 5 seconds
  useEffect(() => {
    if (isCalculating && betOn !== null) {
      setBetOn(null);
    }
  }, [isCalculating, betOn]);

  // Auto-close Win/Loss popup after 3 seconds when enabled
  useEffect(() => {
    if (!winLossModal || !autoClosePopup) return;
    const t = setTimeout(() => setWinLossModal(null), 3500);
    return () => clearTimeout(t);
  }, [winLossModal, autoClosePopup]);

  // Settle a completed period for any mode (guarded against double-invocation)
  const settlePeriod = useCallback(
    (mode: (typeof MODES)[number], endedPeriod: string) => {
      const settleKey = `${mode.value}:${endedPeriod}`;
      if (settledKeysRef.current.has(settleKey)) return;
      settledKeysRef.current.add(settleKey);

      const winNum = Math.floor(Math.random() * 10);
      const winSize: "Big" | "Small" = winNum > 4 ? "Big" : "Small";
      const winColors = getWinColors(winNum);

      setHistories((prev) => {
        const existing = prev[mode.value] || [];
        if (existing.some((r) => r.period === endedPeriod)) return prev;
        return {
          ...prev,
          [mode.value]: [{ period: endedPeriod, winNumber: winNum }, ...existing].slice(0, 100),
        };
      });

      const currentBets = myBetsRef.current;
      const matching = currentBets.filter(
        (b) => b.period === endedPeriod && b.interval === mode.value && b.status === "PENDING"
      );
      if (matching.length === 0) return;

      let totalWager = 0;
      let totalPayout = 0;

      const updatedBets = currentBets.map((b) => {
        if (b.period !== endedPeriod || b.interval !== mode.value || b.status !== "PENDING") {
          return b;
        }
        totalWager += b.betAmount;
        const fee = Number((b.betAmount * 0.02).toFixed(2));
        const effective = Number((b.betAmount - fee).toFixed(2));
        let mult = 0;

        if (/^\d$/.test(b.select)) {
          if (Number(b.select) === winNum) mult = 9;
        } else if (b.select === "Violet") {
          if (winNum === 0 || winNum === 5) mult = 4.5;
        } else if (b.select === "Green") {
          if ([1, 3, 7, 9].includes(winNum)) mult = 2;
          else if (winNum === 5) mult = 1.5;
        } else if (b.select === "Red") {
          if ([2, 4, 6, 8].includes(winNum)) mult = 2;
          else if (winNum === 0) mult = 1.5;
        } else if (b.select === "Big") {
          if (winNum >= 5) mult = 2;
        } else if (b.select === "Small") {
          if (winNum <= 4) mult = 2;
        }

        const payout = Number((effective * mult).toFixed(2));
        totalPayout += payout;
        const isWin = payout > 0;

        return {
          ...b,
          status: isWin ? ("WIN" as const) : ("LOSE" as const),
          winNumber: winNum,
          winAmount: payout,
          charge: fee,
          netWinAmount: isWin ? payout : -b.betAmount,
        };
      });

      myBetsRef.current = updatedBets;
      setMyBets(updatedBets);

      const store = loadZayranStore();
      const user = getSessionUser();
      if (totalPayout > 0) {
        const nextBal = Number((balanceRef.current + totalPayout).toFixed(2));
        balanceRef.current = nextBal;
        setBalance(nextBal);
        if (!user) {
          try {
            localStorage.setItem("zayran_guest_balance", String(nextBal));
          } catch {
            // ignore
          }
        }
      }

      const newHistoryRecords = matching.map((b, idx) => {
        const settled = updatedBets.find((u) => u.id === b.id) || b;
        return {
          id: `gh-${Date.now()}-${idx}`,
          roundNumber: endedPeriod,
          gameType: "BIG_SMALL" as const,
          gameName: `Win Go ${mode.label}`,
          uid: user?.uid || "DEMO",
          displayName: user?.displayName || "Demo Member",
          wager: b.betAmount,
          payout: settled.winAmount,
          multiplier: b.betAmount > 0 ? Number((settled.winAmount / b.betAmount).toFixed(2)) : 0,
          choice: `${b.select} (${mode.label})`,
          isWin: settled.status === "WIN",
          outcomeHash: Math.random().toString(16).slice(2, 18),
          createdAt: new Date().toISOString(),
        };
      });

      saveZayranStore({
        ...store,
        users: user
          ? store.users.map((u) =>
              u.id === user.id
                ? {
                    ...u,
                    balance: Number((u.balance + totalPayout).toFixed(2)),
                  }
                : u
            )
          : store.users,
        gameHistory: [...newHistoryRecords, ...store.gameHistory].slice(0, 50),
      });

      if (mode.value === intervalVal) {
        const isWin = totalPayout > 0;
        const net = isWin ? Number(totalPayout.toFixed(2)) : -Number(totalWager.toFixed(2));
        setWinLossModal({
          isWin,
          winNumber: winNum,
          winSize,
          winColors,
          netAmount: net,
          period: endedPeriod,
          modeLabel: mode.label,
        });
      }
    },
    [intervalVal]
  );

  // Master 1-second tick driving all 4 WinGo rooms
  useEffect(() => {
    if (!mounted) return;
    const tick = () => {
      const now = Date.now();
      setNowMs(now);

      MODES.forEach((m) => {
        const info = getCurrentPeriodInfo(m.sec, m.code, now);
        const prevPeriod = lastPeriodRef.current[m.value];
        if (prevPeriod && prevPeriod !== info.period) {
          settlePeriod(m, prevPeriod);
          if (m.value === intervalVal) {
            playTick(true);
          }
        } else if (m.value === intervalVal && info.secondsLeft <= 5 && info.secondsLeft > 0) {
          playTick(false);
        }
        lastPeriodRef.current[m.value] = info.period;
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [mounted, intervalVal, playTick, settlePeriod]);

  // Draw red connecting line on Chart canvas
  const modeHistory = histories[intervalVal] || [];
  const PAGE_SIZE = 10;
  const gameTotalPages = Math.max(1, Math.ceil(modeHistory.length / PAGE_SIZE));
  const pagedGameHistory = modeHistory.slice((gamePage - 1) * PAGE_SIZE, gamePage * PAGE_SIZE);
  const pagedChartHistory = modeHistory.slice((chartPage - 1) * PAGE_SIZE, chartPage * PAGE_SIZE);

  const modeMyBets = useMemo(
    () => myBets.filter((b) => b.interval === intervalVal),
    [myBets, intervalVal]
  );
  const myTotalPages = Math.max(1, Math.ceil(modeMyBets.length / PAGE_SIZE));
  const pagedMyBets = modeMyBets.slice((myPage - 1) * PAGE_SIZE, myPage * PAGE_SIZE);

  useEffect(() => {
    if (activeTab !== "chart") return;
    const drawLine = () => {
      const canvas = chartCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const canvasRect = canvas.getBoundingClientRect();
      const points = chartPointRefs.current.slice(0, pagedChartHistory.length).filter(Boolean);
      if (points.length < 2) return;

      ctx.beginPath();
      points.forEach((pt, idx) => {
        if (!pt) return;
        const r = pt.getBoundingClientRect();
        const x = r.left - canvasRect.left + r.width / 2;
        const y = r.top - canvasRect.top + r.height / 2;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#fb4e4e";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    };

    const raf = requestAnimationFrame(drawLine);
    window.addEventListener("resize", drawLine);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", drawLine);
    };
  }, [activeTab, pagedChartHistory, chartPage, intervalVal]);

  // Statistics for Chart tab (last 100 periods)
  const chartStats = useMemo(() => {
    const sample = modeHistory.slice(0, 100);
    const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    return digits.map((d) => {
      const freq = sample.filter((r) => r.winNumber === d).length;
      const firstHit = sample.findIndex((r) => r.winNumber === d);
      const missing = firstHit === -1 ? sample.length : firstHit;
      let maxConsec = 0;
      let curConsec = 0;
      let gaps: number[] = [];
      let curGap = 0;
      sample.forEach((r) => {
        if (r.winNumber === d) {
          curConsec += 1;
          maxConsec = Math.max(maxConsec, curConsec);
          gaps.push(curGap);
          curGap = 0;
        } else {
          curConsec = 0;
          curGap += 1;
        }
      });
      const avgMissing = gaps.length > 0 ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : missing;
      return { digit: d, missing, avgMissing, freq, maxConsec };
    });
  }, [modeHistory]);

  const handleOpenBet = (choice: BetChoice) => {
    if (gamePaused) {
      showToast("error", "This game is currently paused by Admin.");
      return;
    }
    if (isCalculating) {
      showToast("error", "Betting is locked during the last 5 seconds.");
      return;
    }
    setBetOn(choice);
  };

  const handleRandomClick = async () => {
    if (isRandomSpinning || isCalculating || gamePaused) return;
    setIsRandomSpinning(true);
    for (let i = 0; i < 16; i++) {
      setRandomHighlight(Math.floor(Math.random() * 10));
      await new Promise((r) => setTimeout(r, 90));
    }
    const finalDigit = Math.floor(Math.random() * 10);
    setRandomHighlight(finalDigit);
    await new Promise((r) => setTimeout(r, 140));
    setRandomHighlight(null);
    setIsRandomSpinning(false);
    setBetOn(finalDigit);
  };

  const handlePlaceBet = () => {
    if (betOn === null) return;
    if (!betAgreed) {
      showToast("error", "Please agree to the Pre-sale rules.");
      return;
    }
    const total = Number((betBase * betQty).toFixed(2));
    if (total < 1) {
      showToast("error", "Minimum bet amount is ₹1.");
      return;
    }
    if (total > balance) {
      showToast("error", "Insufficient wallet balance.");
      return;
    }
    if (isCalculating) {
      setBetOn(null);
      showToast("error", "Betting window closed for this period.");
      return;
    }

    const selectLabel = String(betOn);
    const nextBalance = Number((balanceRef.current - total).toFixed(2));
    balanceRef.current = nextBalance;
    setBalance(nextBalance);

    // Sync deducted balance to zayran_store immediately
    const store = loadZayranStore();
    const user = getSessionUser();
    if (user) {
      saveZayranStore({
        ...store,
        users: store.users.map((u) =>
          u.id === user.id
            ? { ...u, balance: nextBalance, totalWager: u.totalWager + total }
            : u
        ),
      });
    } else {
      try {
        localStorage.setItem("zayran_guest_balance", String(nextBalance));
      } catch {
        // ignore
      }
    }

    const newBet: MyBetItem = {
      id: `bet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      period: currentPeriodInfo.period,
      interval: intervalVal,
      select: selectLabel,
      betAmount: total,
      quantity: betQty,
      status: "PENDING",
      winAmount: 0,
      charge: Number((total * 0.02).toFixed(2)),
      netWinAmount: 0,
      dateTime: new Date().toISOString(),
    };

    const nextBets = [newBet, ...myBetsRef.current];
    myBetsRef.current = nextBets;
    setMyBets(nextBets);
    setBetOn(null);
    showToast("success", "Betting succeeded");
  };

  const handleRefreshWallet = () => {
    setRefreshSpin(true);
    const user = getSessionUser();
    if (user) setBalance(user.balance);
    showToast("success", "Wallet refreshed");
    setTimeout(() => setRefreshSpin(false), 500);
  };

  // Format countdown digits
  const mins = Math.floor(currentPeriodInfo.secondsLeft / 60);
  const secs = currentPeriodInfo.secondsLeft % 60;
  const minStr = String(mins).padStart(2, "0");
  const secStr = String(secs).padStart(2, "0");
  const totalBetAmount = Number((betBase * betQty).toFixed(2));
  const choiceColor = getChoiceTextColor(betOn);

  return (
    <div className="min-h-screen bg-[#292929] text-white pb-8">
      {/* Notyf-style floating toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-[80] px-4 py-2.5 rounded-lg shadow-xl text-xs font-bold text-white flex items-center gap-2 animate-popup-zoom ${
            toast.type === "success" ? "bg-[#40ad72]" : "bg-[#fd565c]"
          }`}
        >
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Top Dark Header (#3F3F3F) */}
      <header className="sticky top-0 z-40 h-12 bg-[#3F3F3F] px-3.5 flex items-center justify-between border-b border-white/5">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-1.5 text-white hover:opacity-80"
          aria-label="Back"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <Link href="/" className="flex items-center justify-center">
          <span className="text-[28px] font-black italic tracking-tighter text-[#ff1e1e] leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
            Z
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          className="p-1.5 text-white/85 hover:text-white"
          aria-label="Toggle sound"
        >
          {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-white/45" />}
        </button>
      </header>

      <div className="px-3.5 pt-2.5 space-y-3">
        {/* Brushed Gold Wallet Card */}
        <div className="wingo-gold-gradient rounded-[20px] p-4 shadow-lg">
          <div className="flex items-center gap-1.5 text-[#8f5206] text-xs font-semibold">
            <Wallet className="w-4 h-4 text-[#f9f0cf] fill-[#f9f0cf]/40" />
            <span>Wallet balance</span>
          </div>

          <div className="mt-1 flex items-center gap-2">
            <span
              id="spnwallet"
              className="text-[22px] font-extrabold text-[#8f5206] tabular-nums tracking-tight"
            >
              ₹{balance.toFixed(2)}
            </span>
            <button
              type="button"
              onClick={handleRefreshWallet}
              className="p-1 text-[#8f5206]/80 hover:text-[#8f5206]"
              aria-label="Refresh balance"
            >
              <RefreshCw
                className={`w-4 h-4 transition-transform duration-500 ${
                  refreshSpin ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-4">
            <Link
              href="/wallet?tab=deposit"
              className="py-2 rounded-full bg-[#8f5206] text-[#fae59f] font-bold text-sm text-center shadow-sm active:scale-[0.98] transition"
            >
              Deposit
            </Link>
            <Link
              href="/wallet?tab=withdraw"
              className="py-2 rounded-full border border-[#8f5206] text-[#8f5206] font-bold text-sm text-center hover:bg-[#8f5206]/10 active:scale-[0.98] transition"
            >
              Withdraw
            </Link>
          </div>
        </div>

        {/* Gold Marquee Notice Pill */}
        <div className="wingo-gold-gradient rounded-full px-3.5 py-2 flex items-center gap-2.5 shadow-sm overflow-hidden">
          <Volume2 className="w-4 h-4 text-[#292929] shrink-0 fill-[#292929]" />
          <div className="flex-1 min-w-0 truncate text-xs font-semibold text-[#292929]">
            {announcement}
          </div>
        </div>

        {gamePaused && (
          <div className="bg-amber-950/80 border border-amber-500/40 rounded-2xl p-3.5 text-center space-y-1">
            <AlertTriangle className="w-5 h-5 text-amber-400 mx-auto" />
            <div className="text-xs font-bold text-amber-200">Game Paused by Admin</div>
            <div className="text-[11px] text-amber-300/80">
              Enable Royal Big Small in Admin Console to resume rounds.
            </div>
          </div>
        )}

        {/* 4 Duration Tabs (.GameList__C) */}
        <div className="grid grid-cols-4 bg-[#3A3A3A] rounded-xl overflow-hidden shadow">
          {MODES.map((m) => {
            const active = intervalVal === m.value;
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => {
                  setIntervalVal(m.value);
                  setGamePage(1);
                  setChartPage(1);
                  setMyPage(1);
                }}
                className={`py-2.5 px-1 flex flex-col items-center justify-center rounded-xl transition ${
                  active ? "wingo-tab-active text-[#8f5206] shadow" : "text-[#b2b2b2]"
                }`}
              >
                <WinGoClockIcon active={active} />
                <span className="text-[11px] font-semibold leading-tight mt-1">Win Go</span>
                <span className="text-[11px] font-bold leading-tight">{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Gold Notched Ticket Card (.TimeLeft__C matching diban-f8c2e476.png) */}
        <div className="relative wingo-gold-gradient rounded-2xl px-3.5 py-3 shadow-md grid grid-cols-2 items-center overflow-hidden">
          {/* Top & Bottom Semicircular Ticket Cutouts */}
          <span className="absolute left-1/2 -top-2.5 -translate-x-1/2 w-5 h-5 rounded-full bg-[#292929]" />
          <span className="absolute left-1/2 -bottom-2.5 -translate-x-1/2 w-5 h-5 rounded-full bg-[#292929]" />
          {/* Center Vertical Dashed Line */}
          <span className="absolute left-1/2 top-3 bottom-3 -translate-x-1/2 border-l border-dashed border-[#8f5206]/55" />

          {/* Left Half: How to play + mode + last 5 balls */}
          <div className="pr-3 space-y-2">
            <button
              id="howtoplayopen"
              type="button"
              onClick={() => setShowHowToPlay(true)}
              className="w-full max-w-[140px] py-1 px-2.5 rounded-full border border-[#8f5206] text-[#8f5206] text-[11px] font-semibold flex items-center justify-center gap-1.5 hover:bg-[#8f5206]/10 transition"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>How to play</span>
            </button>
            <div className="text-xs font-bold text-[#8f5206]">Win Go {activeMode.label}</div>
            <div id="last5" className="flex items-center gap-1">
              {modeHistory.slice(0, 5).map((item, idx) => (
                <WinGoBall key={`${item.period}-${idx}`} num={item.winNumber} size={24} />
              ))}
            </div>
          </div>

          {/* Right Half: Time remaining + 5 boxes + Period ID */}
          <div className="pl-3 text-right space-y-1.5">
            <div className="text-xs font-bold text-[#8f5206]">Time remaining</div>
            <div className="flex items-center justify-end gap-1 font-mono font-black text-lg text-[#8f5206] tabular-nums">
              <span
                className="w-6 h-7 rounded-sm bg-[#faecc1] flex items-center justify-center shadow-inner"
                style={{ clipPath: "polygon(22% 0, 100% 0, 100% 100%, 0 100%, 0 22%)" }}
              >
                {minStr[0]}
              </span>
              <span className="w-6 h-7 rounded-sm bg-[#faecc1] flex items-center justify-center shadow-inner">
                {minStr[1]}
              </span>
              <span className="w-4 h-7 rounded-sm bg-[#faecc1] flex items-center justify-center shadow-inner">
                :
              </span>
              <span className="w-6 h-7 rounded-sm bg-[#faecc1] flex items-center justify-center shadow-inner">
                {secStr[0]}
              </span>
              <span
                className="w-6 h-7 rounded-sm bg-[#faecc1] flex items-center justify-center shadow-inner"
                style={{ clipPath: "polygon(0 0, 100% 0, 100% 78%, 78% 100%, 0 100%)" }}
              >
                {secStr[1]}
              </span>
            </div>
            <div
              id="spnPeriodCounterOne"
              className="text-[13px] font-bold text-[#8f5206] tabular-nums tracking-tight"
            >
              {currentPeriodInfo.period}
            </div>
          </div>
        </div>

        {/* Main Betting Board (.Betting__C on #3A3A3A) */}
        <div className="relative bg-[#3A3A3A] rounded-2xl p-3 space-y-3 shadow-md">
          {/* Last-5-Seconds Lock Overlay (.Betting__C-mark) */}
          {isCalculating && (
            <div
              id="pnl_disableloaderOne"
              className="absolute inset-0 z-30 bg-black/60 rounded-2xl flex items-center justify-center gap-6"
            >
              <div className="w-[108px] h-[154px] rounded-2xl wingo-gold-btn flex items-center justify-center text-[#8f5206] font-extrabold text-[104px] leading-none shadow-2xl tabular-nums">
                {secStr[0]}
              </div>
              <div className="w-[108px] h-[154px] rounded-2xl wingo-gold-btn flex items-center justify-center text-[#8f5206] font-extrabold text-[104px] leading-none shadow-2xl tabular-nums">
                {secStr[1]}
              </div>
            </div>
          )}

          {/* Green / Violet / Red */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleOpenBet("Green")}
              className="h-9 rounded-tr-xl rounded-bl-xl bg-[#40ad72] text-white text-sm font-medium shadow-sm active:scale-95 transition"
            >
              Green
            </button>
            <button
              type="button"
              onClick={() => handleOpenBet("Violet")}
              className="h-9 rounded-xl bg-[#b659fe] text-white text-sm font-medium shadow-sm active:scale-95 transition"
            >
              Violet
            </button>
            <button
              type="button"
              onClick={() => handleOpenBet("Red")}
              className="h-9 rounded-tl-xl rounded-br-xl bg-[#fd565c] text-white text-sm font-medium shadow-sm active:scale-95 transition"
            >
              Red
            </button>
          </div>

          {/* 0–9 Glossy 3D Balls on #303030 */}
          <div className="bg-[#303030] rounded-xl p-2.5 grid grid-cols-5 gap-y-2.5 gap-x-2">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleOpenBet(n)}
                className="flex items-center justify-center active:scale-90 transition"
              >
                <WinGoBall num={n} size={52} active={randomHighlight === n} />
              </button>
            ))}
          </div>

          {/* Random + X1..X100 Multipliers */}
          <div className="flex items-center justify-between gap-1.5">
            <button
              id="random-btn"
              type="button"
              onClick={handleRandomClick}
              disabled={isRandomSpinning}
              className="px-3 h-8 rounded-lg border border-[#D9AC4F] text-[#d9ac4f] text-xs font-medium shrink-0 hover:bg-[#D9AC4F]/10 active:scale-95 transition"
            >
              Random
            </button>
            <div className="flex items-center gap-1 flex-1 justify-end overflow-x-auto">
              {MULTIPLIERS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setBetQty(m)}
                  className={`h-7 min-w-[36px] px-1.5 rounded-lg text-[11px] font-semibold transition shrink-0 ${
                    betQty === m
                      ? "bg-[#D9AC4F] text-[#8f5206] font-bold"
                      : "bg-[#A6A9AE] text-[#404040]"
                  }`}
                >
                  X{m}
                </button>
              ))}
            </div>
          </div>

          {/* Joined Big / Small Pill Bar */}
          <div className="grid grid-cols-2 rounded-full overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => handleOpenBet("Big")}
              className="h-9 bg-[#ffa82e] text-white font-semibold text-base active:opacity-90 transition"
            >
              Big
            </button>
            <button
              type="button"
              onClick={() => handleOpenBet("Small")}
              className="h-9 bg-[#6da7f4] text-white font-semibold text-base active:opacity-90 transition"
            >
              Small
            </button>
          </div>
        </div>

        {/* 3 Bottom Record Navigation Tabs (.RecordNav__C) */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: "game" as const, label: "Game history" },
            { id: "chart" as const, label: "Chart" },
            { id: "my" as const, label: "My history" },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-9 rounded-lg text-xs font-semibold transition ${
                  active
                    ? "wingo-gold-btn text-[#8f5206] font-bold shadow"
                    : "bg-[#3A3A3A] text-[#a6a9ae]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Game History (.GameRecord__C) */}
        {activeTab === "game" && (
          <div className="rounded-xl overflow-hidden shadow-sm">
            <div className="bg-[#6F6F6F] text-white grid grid-cols-12 text-xs font-bold py-2.5 px-3">
              <span className="col-span-4 text-left">Period</span>
              <span className="col-span-3 text-center">Number</span>
              <span className="col-span-3 text-center">Big Small</span>
              <span className="col-span-2 text-center">Color</span>
            </div>

            <div className="bg-[#3A3A3A] divide-y divide-[#292929]">
              {pagedGameHistory.map((row) => {
                const isBig = row.winNumber > 4;
                const colors = getWinColors(row.winNumber);
                return (
                  <div
                    key={row.period}
                    className="grid grid-cols-12 items-center py-2.5 px-3 text-xs text-white"
                  >
                    <span className="col-span-4 tabular-nums truncate">{row.period}</span>
                    <span className="col-span-3 flex justify-center">
                      <span
                        className={`text-xl font-extrabold leading-none ${
                          row.winNumber === 0
                            ? "bg-gradient-to-b from-[#fd565c] via-[#fd565c] to-[#b659fe] bg-clip-text text-transparent"
                            : row.winNumber === 5
                            ? "bg-gradient-to-b from-[#40ad72] via-[#40ad72] to-[#b659fe] bg-clip-text text-transparent"
                            : row.winNumber % 2 === 1
                            ? "text-[#40ad72]"
                            : "text-[#fd565c]"
                        }`}
                      >
                        {row.winNumber}
                      </span>
                    </span>
                    <span className="col-span-3 text-center">{isBig ? "Big" : "Small"}</span>
                    <span className="col-span-2 flex items-center justify-center gap-1.5">
                      {colors.map((c) => (
                        <span
                          key={c}
                          className={`w-2.5 h-2.5 rounded-full ${
                            c === "Green"
                              ? "bg-[#40ad72]"
                              : c === "Red"
                              ? "bg-[#fd565c]"
                              : "bg-[#b659fe]"
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Pagination Footer */}
            <div className="bg-[#3A3A3A] border-t border-[#292929] py-3 px-4 flex items-center justify-center gap-6 text-xs text-white">
              <button
                type="button"
                disabled={gamePage <= 1}
                onClick={() => setGamePage((p) => Math.max(1, p - 1))}
                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  gamePage <= 1 ? "bg-[#A6A9AE] text-[#3A3A3A] opacity-55" : "bg-[#D9AC4F] text-[#8f5206]"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="tabular-nums font-medium">
                {gamePage}/{gameTotalPages}
              </span>
              <button
                type="button"
                disabled={gamePage >= gameTotalPages}
                onClick={() => setGamePage((p) => Math.min(gameTotalPages, p + 1))}
                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  gamePage >= gameTotalPages
                    ? "bg-[#A6A9AE] text-[#3A3A3A] opacity-55"
                    : "bg-[#D9AC4F] text-[#8f5206]"
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Chart (.Trend__C) */}
        {activeTab === "chart" && (
          <div className="space-y-3">
            {/* Statistic Summary Card */}
            <div className="bg-[#3A3A3A] rounded-xl p-3 space-y-2 text-[11px]">
              <div className="text-xs font-semibold text-white mb-1">
                Statistic (last 100 Periods)
              </div>
              <div className="flex items-center">
                <span className="w-28 text-white/85 shrink-0">Winning number</span>
                <div className="flex-1 flex justify-between">
                  {chartStats.map((st) => (
                    <span
                      key={st.digit}
                      className="w-4 h-4 rounded-full border border-[#fd565c] text-[#fd565c] flex items-center justify-center text-[10px]"
                    >
                      {st.digit}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center">
                <span className="w-28 text-white/75 shrink-0">Missing</span>
                <div className="flex-1 flex justify-between text-[#a6a9ae] tabular-nums">
                  {chartStats.map((st) => (
                    <span key={st.digit} className="w-4 text-center">
                      {st.missing}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center">
                <span className="w-28 text-white/75 shrink-0">Avg missing</span>
                <div className="flex-1 flex justify-between text-[#a6a9ae] tabular-nums">
                  {chartStats.map((st) => (
                    <span key={st.digit} className="w-4 text-center">
                      {st.avgMissing}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center">
                <span className="w-28 text-white/75 shrink-0">Frequency</span>
                <div className="flex-1 flex justify-between text-[#a6a9ae] tabular-nums">
                  {chartStats.map((st) => (
                    <span key={st.digit} className="w-4 text-center">
                      {st.freq}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center">
                <span className="w-28 text-white/75 shrink-0">Max consecutive</span>
                <div className="flex-1 flex justify-between text-[#a6a9ae] tabular-nums">
                  {chartStats.map((st) => (
                    <span key={st.digit} className="w-4 text-center">
                      {st.maxConsec}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Period + 0..9 Trend Rows + Canvas Connecting Polyline */}
            <div className="rounded-xl overflow-hidden shadow-sm">
              <div className="bg-[#6F6F6F] text-white grid grid-cols-12 text-xs font-bold py-2.5 px-3">
                <span className="col-span-4 text-left">Period</span>
                <span className="col-span-8 text-center">Number</span>
              </div>

              <div className="relative bg-[#3A3A3A] divide-y divide-[#292929]">
                <canvas
                  ref={chartCanvasRef}
                  className="absolute inset-0 w-full h-full pointer-events-none z-10"
                />
                {pagedChartHistory.map((row, rowIdx) => {
                  const isBig = row.winNumber > 4;
                  return (
                    <div
                      key={row.period}
                      className="grid grid-cols-12 items-center py-3 px-2.5 text-[11px] relative"
                    >
                      <span className="col-span-4 text-white tabular-nums truncate pr-1">
                        {row.period}
                      </span>
                      <div className="col-span-8 flex items-center justify-between">
                        <div className="flex items-center gap-[3px]">
                          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
                            const hit = row.winNumber === digit;
                            const hitBg =
                              digit === 0
                                ? "linear-gradient(135deg, #fb4e4e 50%, #b659fe 50%)"
                                : digit === 5
                                ? "linear-gradient(135deg, #40ad72 50%, #b659fe 50%)"
                                : digit % 2 === 1
                                ? "#40ad72"
                                : "#fb4e4e";
                            return (
                              <div
                                key={digit}
                                ref={(el) => {
                                  if (hit) chartPointRefs.current[rowIdx] = el;
                                }}
                                style={hit ? { background: hitBg } : undefined}
                                className={`w-[17px] h-[17px] rounded-full flex items-center justify-center text-[10px] tabular-nums relative ${
                                  hit
                                    ? "z-20 text-white font-bold"
                                    : "border border-[#A6A9AE] text-[#a6a9ae]"
                                }`}
                              >
                                {digit}
                              </div>
                            );
                          })}
                        </div>
                        <span
                          className={`w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${
                            isBig ? "bg-[#ffa82e]" : "bg-[#6da7f4]"
                          }`}
                        >
                          {isBig ? "B" : "S"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-[#3A3A3A] border-t border-[#292929] py-3 px-4 flex items-center justify-center gap-6 text-xs text-white">
                <button
                  type="button"
                  disabled={chartPage <= 1}
                  onClick={() => setChartPage((p) => Math.max(1, p - 1))}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    chartPage <= 1 ? "bg-[#A6A9AE] text-[#3A3A3A] opacity-55" : "bg-[#D9AC4F] text-[#8f5206]"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="tabular-nums font-medium">
                  {chartPage}/{gameTotalPages}
                </span>
                <button
                  type="button"
                  disabled={chartPage >= gameTotalPages}
                  onClick={() => setChartPage((p) => Math.min(gameTotalPages, p + 1))}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    chartPage >= gameTotalPages
                      ? "bg-[#A6A9AE] text-[#3A3A3A] opacity-55"
                      : "bg-[#D9AC4F] text-[#8f5206]"
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: My History (.MyGameRecord__C + Expandable Details) */}
        {activeTab === "my" && (
          <div className="bg-[#3A3A3A] rounded-xl overflow-hidden shadow-sm">
            <div className="px-3 py-2.5 flex justify-end border-b border-[#292929]">
              <Link
                href="/history"
                className="px-3 py-1 rounded-xl border border-[#D9AC4F] text-[#d9ac4f] text-xs flex items-center gap-1"
              >
                <span>Detail</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {pagedMyBets.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#a6a9ae]">
                No bets placed in Win Go {activeMode.label} yet.
              </div>
            ) : (
              <div className="divide-y divide-[#292929]">
                {pagedMyBets.map((bet) => {
                  const isExpanded = expandedBetId === bet.id;
                  const winNum = bet.winNumber ?? 0;
                  const winColors = getWinColors(winNum);
                  const isBig = winNum > 4;
                  const isSuccess = bet.status === "WIN";
                  const isPending = bet.status === "PENDING";

                  return (
                    <div key={bet.id}>
                      <button
                        type="button"
                        onClick={() => setExpandedBetId(isExpanded ? null : bet.id)}
                        className="w-full px-3 py-3 flex items-center justify-between text-left hover:bg-white/5 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0 uppercase shadow"
                            style={{ background: getChoiceBadgeBg(bet.select) }}
                          >
                            {getChoiceShortLabel(bet.select)}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white tabular-nums">
                              {bet.period}
                            </div>
                            <div className="text-[11px] text-[#a6a9ae] mt-0.5">
                              {formatOrderTime(bet.dateTime)}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div
                            className={`inline-block px-3 py-0.5 rounded border text-[11px] font-semibold ${
                              isPending
                                ? "border-[#D9AC4F] text-[#D9AC4F]"
                                : isSuccess
                                ? "border-[#40ad72] text-[#40ad72]"
                                : "border-[#fd565c] text-[#fd565c]"
                            }`}
                          >
                            {isPending ? "Pending" : isSuccess ? "Succeed" : "Failed"}
                          </div>
                          <div
                            className={`text-xs font-bold tabular-nums mt-1 ${
                              isPending
                                ? "text-[#D9AC4F]"
                                : isSuccess
                                ? "text-[#40ad72]"
                                : "text-[#fd565c]"
                            }`}
                          >
                            {isPending
                              ? `₹${bet.betAmount}`
                              : isSuccess
                              ? `+₹${bet.netWinAmount.toFixed(2)}`
                              : `-₹${bet.betAmount}`}
                          </div>
                        </div>
                      </button>

                      {/* Expandable Details Drawer matching step_80.png */}
                      {isExpanded && (
                        <div className="px-3 pb-3 pt-1 space-y-1.5 bg-[#333333] text-xs">
                          <div className="text-sm font-bold text-white pb-1">Details</div>
                          {[
                            { label: "Period", value: bet.period },
                            { label: "Purchase amount", value: `₹${bet.betAmount}` },
                            { label: "Quantity", value: String(bet.quantity) },
                          ].map((row) => (
                            <div
                              key={row.label}
                              className="bg-[#3f3f3f] rounded-md px-2.5 py-1.5 flex items-center justify-between"
                            >
                              <span className="text-[#a6a9ae]">{row.label}</span>
                              <span className="text-white tabular-nums">{row.value}</span>
                            </div>
                          ))}

                          <div className="bg-[#3f3f3f] rounded-md px-2.5 py-1.5 flex items-center justify-between">
                            <span className="text-[#a6a9ae]">Result</span>
                            {isPending ? (
                              <span className="text-[#D9AC4F]">Waiting draw</span>
                            ) : (
                              <div className="flex items-center gap-1.5 font-semibold">
                                <span className="text-white">{winNum}</span>
                                {winColors.map((c) => (
                                  <span
                                    key={c}
                                    className={
                                      c === "Green"
                                        ? "text-[#40ad72]"
                                        : c === "Red"
                                        ? "text-[#fd565c]"
                                        : "text-[#b659fe]"
                                    }
                                  >
                                    {c}
                                  </span>
                                ))}
                                <span className={isBig ? "text-[#ffa82e]" : "text-[#6da7f4]"}>
                                  {isBig ? "Big" : "Small"}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="bg-[#3f3f3f] rounded-md px-2.5 py-1.5 flex items-center justify-between">
                            <span className="text-[#a6a9ae]">Select</span>
                            <span className="text-white uppercase font-semibold">{bet.select}</span>
                          </div>

                          <div className="bg-[#3f3f3f] rounded-md px-2.5 py-1.5 flex items-center justify-between">
                            <span className="text-[#a6a9ae]">Status</span>
                            <span
                              className={
                                isPending
                                  ? "text-[#D9AC4F]"
                                  : isSuccess
                                  ? "text-[#40ad72]"
                                  : "text-[#fd565c]"
                              }
                            >
                              {isPending ? "Pending" : isSuccess ? "Succeed" : "Failed"}
                            </span>
                          </div>

                          <div className="bg-[#3f3f3f] rounded-md px-2.5 py-1.5 flex items-center justify-between">
                            <span className="text-[#a6a9ae]">Win/lose</span>
                            <span
                              className={`tabular-nums ${
                                isPending
                                  ? "text-[#D9AC4F]"
                                  : isSuccess
                                  ? "text-[#40ad72]"
                                  : "text-[#fd565c]"
                              }`}
                            >
                              {isPending
                                ? "--"
                                : isSuccess
                                ? `+₹${bet.winAmount}`
                                : `-₹${bet.betAmount}`}
                            </span>
                          </div>

                          <div className="bg-[#3f3f3f] rounded-md px-2.5 py-1.5 flex items-center justify-between">
                            <span className="text-[#a6a9ae]">Tax</span>
                            <span className="text-white tabular-nums">₹{bet.charge}</span>
                          </div>

                          <div className="bg-[#3f3f3f] rounded-md px-2.5 py-1.5 flex items-center justify-between">
                            <span className="text-[#a6a9ae]">Amount after tax</span>
                            <span className="text-[#fd565c] tabular-nums">
                              ₹{isSuccess ? bet.netWinAmount : 0}
                            </span>
                          </div>

                          <div className="bg-[#3f3f3f] rounded-md px-2.5 py-1.5 flex items-center justify-between">
                            <span className="text-[#a6a9ae]">Order time</span>
                            <span className="text-white">{formatOrderTime(bet.dateTime)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="border-t border-[#292929] py-3 px-4 flex items-center justify-center gap-6 text-xs text-white">
              <button
                type="button"
                disabled={myPage <= 1}
                onClick={() => setMyPage((p) => Math.max(1, p - 1))}
                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  myPage <= 1 ? "bg-[#A6A9AE] text-[#3A3A3A] opacity-55" : "bg-[#D9AC4F] text-[#8f5206]"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="tabular-nums font-medium">
                {myBets.length === 0 ? 0 : myPage}/{myTotalPages}
              </span>
              <button
                type="button"
                disabled={myPage >= myTotalPages}
                onClick={() => setMyPage((p) => Math.min(myTotalPages, p + 1))}
                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  myPage >= myTotalPages
                    ? "bg-[#A6A9AE] text-[#3A3A3A] opacity-55"
                    : "bg-[#D9AC4F] text-[#8f5206]"
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Betting Bottom-Sheet Modal (#bet-modal matching step_47_shot_4.png & step_71_shot_2.png) */}
      {betOn !== null && (
        <div
          id="bet-overlay"
          className="fixed inset-0 z-50 bg-black/55 flex items-end justify-center"
          onClick={() => setBetOn(null)}
        >
          <div
            id="bet-modal"
            className="w-full max-w-[430px] bg-[#292929] rounded-t-2xl overflow-hidden shadow-2xl animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* V-notched header matching Betting__Popup-head */}
            <div
              className="relative pt-4 pb-8 px-4 text-center"
              style={{
                background: "linear-gradient(90deg, #404040 0%, #6F6F6F 100%)",
              }}
            >
              <div className="text-lg font-bold text-white">Win Go {activeMode.label}</div>
              <div
                className="mt-2.5 mx-auto w-[280px] h-7 rounded-md flex items-center justify-center gap-3 text-xs font-semibold"
                style={{
                  background: "linear-gradient(90deg, #404040 0%, #545454 100%)",
                  color: choiceColor,
                }}
              >
                <span>Select</span>
                <span>{String(betOn)}</span>
              </div>

              {/* Left & right angled V-notch wedges */}
              <div
                className="absolute left-0 bottom-0 w-1/2 h-6 bg-[#292929]"
                style={{ clipPath: "polygon(0 0, 100% 100%, 0 100%)" }}
              />
              <div
                className="absolute right-0 bottom-0 w-1/2 h-6 bg-[#292929]"
                style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}
              />
            </div>

            {/* Body */}
            <div className="px-4 pb-5 pt-2 space-y-4 text-sm bg-[#292929]">
              {/* Balance presets */}
              <div className="flex items-center justify-between">
                <span className="text-white font-medium">Balance</span>
                <div className="flex items-center gap-1.5">
                  {BALANCES.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setBetBase(v)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition ${
                        betBase === v
                          ? "bg-[#D9AC4F] text-[#8f5206] font-bold"
                          : "bg-[#3A3A3A] text-[#a6a9ae]"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity controls */}
              <div className="flex items-center justify-between">
                <span className="text-white font-medium">Quantity</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBetQty((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded-full bg-[#D9AC4F] text-[#292929] font-extrabold text-base flex items-center justify-center active:scale-90 transition"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={betQty}
                    onChange={(e) => setBetQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-20 h-7 rounded-full bg-[#6f7381] border border-[#6F7381] text-white text-center text-xs font-bold outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setBetQty((q) => q + 1)}
                    className="w-7 h-7 rounded-full bg-[#D9AC4F] text-[#292929] font-extrabold text-base flex items-center justify-center active:scale-90 transition"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Multiplier chips */}
              <div className="flex items-center justify-end gap-1.5 flex-wrap">
                {MULTIPLIERS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setBetQty(m)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold transition ${
                      betQty === m
                        ? "bg-[#D9AC4F] text-[#8f5206] font-bold"
                        : "bg-[#3A3A3A] text-[#a6a9ae]"
                    }`}
                  >
                    X{m}
                  </button>
                ))}
              </div>

              {/* Agree + Pre-sale rules */}
              <div className="flex items-center gap-2 pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => setBetAgreed((a) => !a)}
                  className="flex items-center gap-2 text-[#a6a9ae]"
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                      betAgreed
                        ? "bg-[#D9AC4F]/20 border-[#D9AC4F] text-[#D9AC4F]"
                        : "border-[#6F7381] text-transparent"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                  <span>I agree</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPresaleRules(true)}
                  className="text-[#d9ac4f] font-medium hover:underline"
                >
                  《Pre-sale rules》
                </button>
              </div>
            </div>

            {/* Footer Cancel / Total amount */}
            <div className="grid grid-cols-3 h-10 text-sm font-semibold">
              <button
                id="bet-modal-cancel"
                type="button"
                onClick={() => setBetOn(null)}
                className="bg-[#404040] text-[#a6a9ae]"
              >
                Cancel
              </button>
              <button
                id="bet-btn"
                type="button"
                onClick={handlePlaceBet}
                className="col-span-2 bg-[#D9AC4F] text-[#8f5206] font-bold tabular-nums"
              >
                Total amount ₹ {totalBetAmount.toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* How to Play Modal (#howtoplaymodal matching step_47_shot_2.png) */}
      {showHowToPlay && (
        <div
          id="howtoplay"
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
          onClick={() => setShowHowToPlay(false)}
        >
          <div
            id="howtoplaymodal"
            className="w-full max-w-[295px] bg-[#292929] rounded-2xl overflow-hidden shadow-2xl animate-popup-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="py-3.5 text-center text-base font-bold text-white"
              style={{ background: "linear-gradient(180deg, #6F6F6F 0%, #404040 100%)" }}
            >
              How to play
            </div>
            <div className="p-4 max-h-[290px] overflow-y-auto text-[12px] leading-relaxed text-[#cec6ce] space-y-2.5">
              <p>
                {activeMode.sec < 60
                  ? `${activeMode.sec} seconds`
                  : `${activeMode.value} minutes`}{" "}
                1 period, {activeMode.sec - 5} seconds to order, 5 seconds waiting for the draw. It
                opens all day, the total number of purchases in a day is {activeMode.drawsPerDay}{" "}
                times.
              </p>
              <p>All the single bets will be have handling fee 2%.</p>
              <p>
                For example bet 100 Rs after deduct the fee the exact betting amount will be 98 Rs.
              </p>
              <p className="font-bold text-white">Odds:</p>
              <p>
                1. Select Green: if the result shows 1,3,7,9 the pay out is (98*2)=196 ; If the
                result shows 5, the pay out is (98*1.5) 147
              </p>
              <p>
                2. Select Red: if the result shows 2,4,6,8 the pay out is (98*2)=196 ; If the result
                shows 0, the pay out is (98*1.5) 147
              </p>
              <p>3. Select Violet: if the result shows 0 or 5, the pay out is (98*4.5)=441</p>
              <p>
                4. Select Number: if the result is the same as the number you selected, the pay out
                is (98*9)=882
              </p>
              <p>5. Select Big: if the result shows 5,6,7,8,9 the pay out is (98*2)=196</p>
              <p>6. Select Small: if the result shows 0,1,2,3,4 the pay out is (98*2)=196</p>
              <p className="font-bold text-white">GAME RULES:</p>
              <p>
                - It is not allowed to make 2-sided bets in 1 game period (For example: choosing
                green and red or big and small in the same period)
              </p>
              <p>
                - To bet on numbers: the maximum total number that can be selected is 7 in 1 period
                (No more)
              </p>
            </div>
            <div className="py-3.5 px-6 flex justify-center bg-[#292929]">
              <button
                id="howtoplayclose"
                type="button"
                onClick={() => setShowHowToPlay(false)}
                className="w-40 py-2 rounded-full wingo-gold-btn text-[#8f5206] font-bold text-sm shadow"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pre-sale rules dialog */}
      {showPresaleRules && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShowPresaleRules(false)}
        >
          <div
            className="w-full max-w-[300px] bg-[#292929] rounded-2xl overflow-hidden shadow-2xl animate-popup-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="py-3 px-4 flex items-center justify-between text-sm font-bold text-white"
              style={{ background: "linear-gradient(180deg, #6F6F6F 0%, #404040 100%)" }}
            >
              <span>《Pre-sale rules》</span>
              <button type="button" onClick={() => setShowPresaleRules(false)}>
                <X className="w-4 h-4 text-white/80" />
              </button>
            </div>
            <div className="p-4 text-xs text-[#cec6ce] space-y-2 leading-relaxed">
              <p>
                In order to protect the legitimate rights and interests of users participating in the
                pre-sale and maintain the normal operation order of the pre-sale, these rules are
                formulated in accordance with relevant agreements and platform rules.
              </p>
              <p>
                1. All Win Go orders include a 2% handling fee deducted at settlement calculation.
              </p>
              <p>
                2. Betting locks 5 seconds before each draw to lock the pool and calculate outcomes.
              </p>
              <p>
                3. Results are settled automatically when the timer reaches 00:00 and reflected in
                My history &amp; Wallet balance.
              </p>
            </div>
            <div className="pb-4 flex justify-center">
              <button
                type="button"
                onClick={() => setShowPresaleRules(false)}
                className="px-10 py-2 rounded-full wingo-gold-btn text-[#8f5206] font-bold text-xs shadow"
              >
                I know
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exact Win / Loss Ticket Popup (#winonemodal) */}
      {winLossModal && (
        <WinLossTicketModal
          data={winLossModal}
          autoClose={autoClosePopup}
          onToggleAutoClose={() => setAutoClosePopup((v) => !v)}
          onClose={() => setWinLossModal(null)}
        />
      )}
    </div>
  );
}
