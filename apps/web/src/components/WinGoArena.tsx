"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  BookOpen,
  Check,
  Wallet,
  X,
  AlertTriangle,
  Copy,
  Flame,
  Volume2,
  MessageCircle,
} from "lucide-react";
import {
  WinGoBall,
  WinGoClockIcon,
  WinGoHeaderLogo,
  WinGoSoundIcon,
  WinGoSupportIcon,
  WinLossPopupData,
  WinLossTicketModal,
} from "@/components/WinGoGraphics";
import { gameAudio } from "@/lib/game-audio";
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
  orderNumber: string;
  period: string;
  interval: IntervalVal;
  select: string;
  betAmount: number;
  quantity: number;
  contractAmount: number;
  status: "PENDING" | "WIN" | "LOSE";
  winNumber?: number;
  winAmount: number;
  charge: number;
  netWinAmount: number;
  dateTime: string;
}

const MODES: {
  value: IntervalVal;
  label: string;
  ruleTitle: string;
  sec: number;
  code: string;
  drawsPerDay: number;
}[] = [
  { value: 0.5, label: "30sec", ruleTitle: "wingo30s", sec: 30, code: "10005", drawsPerDay: 2880 },
  { value: 1, label: "1Min", ruleTitle: "wingo1Min", sec: 60, code: "10001", drawsPerDay: 1440 },
  { value: 3, label: "3Min", ruleTitle: "wingo3Min", sec: 180, code: "10002", drawsPerDay: 480 },
  { value: 5, label: "5Min", ruleTitle: "wingo5Min", sec: 300, code: "10003", drawsPerDay: 288 },
];

const BALANCES = [1, 10, 100, 1000] as const;
const MULTIPLIERS = [1, 5, 10, 20, 50, 100] as const;
const WINGO_LOCAL_KEY = "zayran_wingo_local_v2";
const WINGO_SOUND_KEY = "zayran_wingo_sound";
const HISTORY_SEED_COUNT = 100;

function getWinColors(n: number): ("Green" | "Red" | "Violet")[] {
  if (n === 0) return ["Red", "Violet"];
  if (n === 5) return ["Green", "Violet"];
  if ([1, 3, 7, 9].includes(n)) return ["Green"];
  return ["Red"];
}

/** Match BDG's UTC-aligned period IDs: YYYYMMDD + modeCode + 4-digit daily round index */
function getCurrentPeriodInfo(intervalSec: number, modeCode: string, nowMs: number) {
  const d = new Date(nowMs);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const startOfUtcDay = Date.UTC(yyyy, d.getUTCMonth(), d.getUTCDate());
  const elapsedSec = Math.max(0, Math.floor((nowMs - startOfUtcDay) / 1000));
  const roundIdx = Math.floor(elapsedSec / intervalSec) + 1;
  const secondsLeft = intervalSec - (elapsedSec % intervalSec);
  const period = `${yyyy}${mm}${dd}${modeCode}${String(roundIdx).padStart(4, "0")}`;
  return { period, secondsLeft, roundIdx };
}

/** Deterministic non-repeating hash for realistic seeded past rounds per mode */
function hashDigit(seedStr: string): number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  return (h >>> 0) % 10;
}

/** CSPRNG uniform digit 0..9 */
function drawRandomDigit(): number {
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % 10;
  }
  return Math.floor(Math.random() * 10);
}

function seedHistoryForMode(
  intervalSec: number,
  modeCode: string,
  nowMs: number,
  count = HISTORY_SEED_COUNT
): GameRoundItem[] {
  const items: GameRoundItem[] = [];
  for (let idx = 1; idx <= count; idx++) {
    const pastMs = nowMs - idx * intervalSec * 1000;
    const info = getCurrentPeriodInfo(intervalSec, modeCode, pastMs);
    items.push({
      period: info.period,
      winNumber: hashDigit(`${modeCode}:${info.period}`),
    });
  }
  return items;
}

function buildOrderNumber(now: Date): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const hh = String(now.getUTCHours()).padStart(2, "0");
  const mm = String(now.getUTCMinutes()).padStart(2, "0");
  const ss = String(now.getUTCSeconds()).padStart(2, "0");
  const tail = String(Math.floor(Math.random() * 10 ** 12)).padStart(12, "0");
  return `WG${y}${m}${d}${hh}${mm}${ss}${tail}`;
}

function formatOrderTime(iso: string): string {
  try {
    const d = new Date(iso);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
  } catch {
    return iso;
  }
}

/** Exact BDG betting bottom-sheet header gradient & active chip/CTA colors */
function getBetTheme(betOn: BetChoice | null): {
  headerBg: string;
  accent: string;
  textColor: string;
} {
  if (betOn === "Green" || betOn === 1 || betOn === 3 || betOn === 7 || betOn === 9) {
    return {
      headerBg: "linear-gradient(90deg, #3faa70 0%, #47ba7c 100%)",
      accent: "#17B15E",
      textColor: "#17B15E",
    };
  }
  if (betOn === "Red" || betOn === 2 || betOn === 4 || betOn === 6 || betOn === 8) {
    return {
      headerBg: "linear-gradient(90deg, #fc5050 0%, #ff646c 100%)",
      accent: "#D23838",
      textColor: "#D23838",
    };
  }
  if (betOn === 0) {
    return {
      headerBg: "linear-gradient(to bottom right, #D23838 50%, #9B48DB 50%)",
      accent: "#D23838",
      textColor: "#D23838",
    };
  }
  if (betOn === 5) {
    return {
      headerBg: "linear-gradient(to bottom right, #17B15E 50%, #9B48DB 50%)",
      accent: "#17B15E",
      textColor: "#17B15E",
    };
  }
  if (betOn === "Violet") {
    return {
      headerBg: "#9B48DB",
      accent: "#9B48DB",
      textColor: "#9B48DB",
    };
  }
  if (betOn === "Big") {
    return {
      headerBg: "#DD9138",
      accent: "#DD9138",
      textColor: "#DD9138",
    };
  }
  if (betOn === "Small") {
    return {
      headerBg: "linear-gradient(90deg, #6ca6f3 0%, #87bcf5 100%)",
      accent: "#5088D3",
      textColor: "#5088D3",
    };
  }
  return {
    headerBg: "linear-gradient(90deg, #404040 0%, #6F6F6F 100%)",
    accent: "#d9ac4f",
    textColor: "#292929",
  };
}

function getChoiceBadgeBg(select: string): string {
  const s = select.toUpperCase();
  if (s === "BIG") return "#DD9138";
  if (s === "SMALL") return "#5088D3";
  if (s === "GREEN" || ["1", "3", "7", "9"].includes(s)) return "#17B15E";
  if (s === "RED" || ["2", "4", "6", "8"].includes(s)) return "#D23838";
  if (s === "VIOLET") return "#9B48DB";
  if (s === "0") return "linear-gradient(135deg, #D23838 50%, #9B48DB 50%)";
  if (s === "5") return "linear-gradient(135deg, #17B15E 50%, #9B48DB 50%)";
  return "#d9ac4f";
}

function getChoiceBadgeText(select: string): string {
  const s = select.toUpperCase();
  if (s === "BIG") return "Big";
  if (s === "SMALL") return "Small";
  if (s === "GREEN" || s === "RED" || s === "VIOLET") return "";
  return select;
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
  const [announcement, setAnnouncement] = useState(
    "Attention! ZayranClub WinGo is running in Virtual-Credit Demo Mode."
  );
  const [supportHandle, setSupportHandle] = useState("@ZayranClubSupport");
  const [gamePaused, setGamePaused] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [refreshSpin, setRefreshSpin] = useState(false);
  const [ballAnimKey, setBallAnimKey] = useState(0);

  const [histories, setHistories] = useState<Record<IntervalVal, GameRoundItem[]>>({
    0.5: [],
    1: [],
    3: [],
    5: [],
  });
  const [myBets, setMyBets] = useState<MyBetItem[]>([]);
  const [nowMs, setNowMs] = useState<number>(0);

  // Betting state
  const [betOn, setBetOn] = useState<BetChoice | null>(null);
  const [betBase, setBetBase] = useState<number>(1);
  const [betQty, setBetQty] = useState<number>(1);
  const [betAgreed, setBetAgreed] = useState<boolean>(true);
  const [randomHighlight, setRandomHighlight] = useState<number | null>(null);
  const [isRandomSpinning, setIsRandomSpinning] = useState(false);

  // Tabs & Modals
  const [activeTab, setActiveTab] = useState<"game" | "chart" | "my">("game");
  const [gamePage, setGamePage] = useState(1);
  const [chartPage, setChartPage] = useState(1);
  const [myPage, setMyPage] = useState(1);
  const [expandedBetId, setExpandedBetId] = useState<string | null>(null);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showPresaleRules, setShowPresaleRules] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [winLossModal, setWinLossModal] = useState<WinLossPopupData | null>(null);
  const [autoClosePopup, setAutoClosePopup] = useState(true);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartPointRefs = useRef<(HTMLDivElement | null)[]>([]);
  const myBetsRef = useRef<MyBetItem[]>([]);
  const historiesRef = useRef<Record<IntervalVal, GameRoundItem[]>>({
    0.5: [],
    1: [],
    3: [],
    5: [],
  });
  const balanceRef = useRef<number>(10000);
  const intervalValRef = useRef<IntervalVal>(initialMode);
  const lastPeriodRef = useRef<Record<IntervalVal, string>>({
    0.5: "",
    1: "",
    3: "",
    5: "",
  });

  const persistWinGo = useCallback(
    (nextBets: MyBetItem[], nextHistories: Record<IntervalVal, GameRoundItem[]>) => {
      myBetsRef.current = nextBets;
      historiesRef.current = nextHistories;
      try {
        localStorage.setItem(
          WINGO_LOCAL_KEY,
          JSON.stringify({
            myBets: nextBets.slice(0, 80),
            histories: nextHistories,
          })
        );
      } catch {
        // ignore
      }
    },
    []
  );

  useEffect(() => {
    intervalValRef.current = intervalVal;
  }, [intervalVal]);

  useEffect(() => {
    gameAudio.setMuted(!soundOn);
  }, [soundOn]);

  const activeMode = useMemo(
    () => MODES.find((m) => m.value === intervalVal) || MODES[0],
    [intervalVal]
  );

  const currentPeriodInfo = useMemo(
    () =>
      mounted && nowMs > 0
        ? getCurrentPeriodInfo(activeMode.sec, activeMode.code, nowMs)
        : { period: "-----------------", secondsLeft: activeMode.sec, roundIdx: 0 },
    [mounted, activeMode.sec, activeMode.code, nowMs]
  );

  const isCalculating = mounted && currentPeriodInfo.secondsLeft <= 5 && currentPeriodInfo.secondsLeft > 0;

  const showToast = useCallback((type: "success" | "error", msg: string) => {
    setToast({ type, msg });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  // Sync store, sound preference, and persisted WinGo state on mount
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
      if (store.platform.marqueeAnnouncement) {
        setAnnouncement(store.platform.marqueeAnnouncement);
      }
      if (store.platform.supportHandle) {
        setSupportHandle(store.platform.supportHandle);
      }
      const matched = store.games.find((g) => g.slug === "big-small");
      setGamePaused(Boolean(matched && !matched.isActive));
    };
    syncStore();

    try {
      const savedSound = localStorage.getItem(WINGO_SOUND_KEY);
      if (savedSound === "0") {
        setSoundOn(false);
        gameAudio.setMuted(true);
      }
    } catch {
      // ignore
    }

    const now = Date.now();
    const initialHistories: Record<IntervalVal, GameRoundItem[]> = {
      0.5: seedHistoryForMode(30, "10005", now),
      1: seedHistoryForMode(60, "10001", now),
      3: seedHistoryForMode(180, "10002", now),
      5: seedHistoryForMode(300, "10003", now),
    };

    let loadedBets: MyBetItem[] = [];
    let loadedHistories: Record<IntervalVal, GameRoundItem[]> = initialHistories;

    try {
      const raw = localStorage.getItem(WINGO_LOCAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          myBets?: MyBetItem[];
          histories?: Partial<Record<IntervalVal, GameRoundItem[]>>;
        };
        if (parsed.myBets && Array.isArray(parsed.myBets)) {
          loadedBets = parsed.myBets;
        }
        if (parsed.histories) {
          loadedHistories = {
            0.5:
              parsed.histories[0.5] && parsed.histories[0.5].length >= 50
                ? parsed.histories[0.5]
                : initialHistories[0.5],
            1:
              parsed.histories[1] && parsed.histories[1].length >= 50
                ? parsed.histories[1]
                : initialHistories[1],
            3:
              parsed.histories[3] && parsed.histories[3].length >= 50
                ? parsed.histories[3]
                : initialHistories[3],
            5:
              parsed.histories[5] && parsed.histories[5].length >= 50
                ? parsed.histories[5]
                : initialHistories[5],
          };
        }
      }
    } catch {
      loadedHistories = initialHistories;
    }

    myBetsRef.current = loadedBets;
    historiesRef.current = loadedHistories;
    setMyBets(loadedBets);
    setHistories(loadedHistories);

    setNowMs(now);
    setMounted(true);

    // Unlock audio engine on first gesture
    const unlockHandler = () => gameAudio.unlock();
    window.addEventListener("pointerdown", unlockHandler, { once: true, passive: true });
    window.addEventListener("zayran-store-change", syncStore);
    window.addEventListener("zayran-auth-change", syncStore);
    return () => {
      window.removeEventListener("pointerdown", unlockHandler);
      window.removeEventListener("zayran-store-change", syncStore);
      window.removeEventListener("zayran-auth-change", syncStore);
    };
  }, []);

  // Persist WinGo local state (refs are updated synchronously by persistWinGo to avoid races)
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(
        WINGO_LOCAL_KEY,
        JSON.stringify({
          myBets: myBets.slice(0, 80),
          histories,
        })
      );
    } catch {
      // ignore
    }
  }, [mounted, myBets, histories]);

  // Lock & close betting sheet during last 5 seconds
  useEffect(() => {
    if (isCalculating && betOn !== null) {
      setBetOn(null);
    }
  }, [isCalculating, betOn]);

  // Auto-close Win/Loss popup after 3 seconds when enabled (exact BDG behavior)
  useEffect(() => {
    if (!winLossModal || !autoClosePopup) return;
    const t = setTimeout(() => setWinLossModal(null), 3000);
    return () => clearTimeout(t);
  }, [winLossModal, autoClosePopup]);

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      gameAudio.setMuted(!next);
      try {
        localStorage.setItem(WINGO_SOUND_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      if (next) gameAudio.click();
      return next;
    });
  };

  // Reconcile & settle ALL completed/overdue periods atomically (fixes multi-bet & reload Pending bug)
  const reconcileAllModes = useCallback(
    (now: number, isBootCatchup = false) => {
      let nextHistories: Record<IntervalVal, GameRoundItem[]> = {
        0.5: historiesRef.current[0.5] || [],
        1: historiesRef.current[1] || [],
        3: historiesRef.current[3] || [],
        5: historiesRef.current[5] || [],
      };
      let nextBets = [...myBetsRef.current];
      let historiesChanged = false;
      let betsChanged = false;
      let totalPayoutAllModes = 0;
      const newHistoryRecords: {
        id: string;
        roundNumber: string;
        gameType: "BIG_SMALL";
        gameName: string;
        uid: string;
        displayName: string;
        wager: number;
        payout: number;
        multiplier: number;
        choice: string;
        isWin: boolean;
        outcomeHash: string;
        createdAt: string;
      }[] = [];
      let popupToShow: WinLossPopupData | null = null;
      const user = getSessionUser();

      MODES.forEach((mode) => {
        const info = getCurrentPeriodInfo(mode.sec, mode.code, now);
        const prevPeriod = lastPeriodRef.current[mode.value];
        const transitioned = Boolean(prevPeriod && prevPeriod !== info.period);

        // Gather ALL ended periods: the just-ended transition period AND any overdue PENDING bet periods
        const overduePeriods = nextBets
          .filter(
            (b) =>
              b.interval === mode.value &&
              b.status === "PENDING" &&
              b.period < info.period
          )
          .map((b) => b.period);

        const targetPeriodsSet = new Set<string>(overduePeriods);
        if (transitioned) targetPeriodsSet.add(prevPeriod);
        if (targetPeriodsSet.size === 0) {
          lastPeriodRef.current[mode.value] = info.period;
          return;
        }

        const targetPeriods = Array.from(targetPeriodsSet).sort();
        let modeHistory = nextHistories[mode.value];

        targetPeriods.forEach((endedPeriod) => {
          const existingRound = modeHistory.find((r) => r.period === endedPeriod);
          const winNum = existingRound
            ? existingRound.winNumber
            : isBootCatchup
            ? hashDigit(`${mode.code}:${endedPeriod}`)
            : drawRandomDigit();
          const winSize: "Big" | "Small" = winNum > 4 ? "Big" : "Small";
          const winColors = getWinColors(winNum);

          if (!existingRound) {
            modeHistory = [{ period: endedPeriod, winNumber: winNum }, ...modeHistory]
              .sort((a, b) => (b.period > a.period ? 1 : b.period < a.period ? -1 : 0))
              .slice(0, 100);
            historiesChanged = true;
          }

          if (mode.value === intervalValRef.current && transitioned && endedPeriod === prevPeriod) {
            setBallAnimKey((k) => k + 1);
          }

          const matching = nextBets.filter(
            (b) => b.period === endedPeriod && b.interval === mode.value && b.status === "PENDING"
          );
          if (matching.length === 0) return;

          betsChanged = true;
          let periodWager = 0;
          let periodPayout = 0;

          nextBets = nextBets.map((b) => {
            if (b.period !== endedPeriod || b.interval !== mode.value || b.status !== "PENDING") {
              return b;
            }
            periodWager += b.betAmount;
            const fee = Number((b.betAmount * 0.02).toFixed(2));
            const contract = Number((b.betAmount - fee).toFixed(2));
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

            const payout = Number((contract * mult).toFixed(2));
            periodPayout += payout;
            const isWin = payout > 0;

            newHistoryRecords.push({
              id: `gh-${Date.now()}-${mode.code}-${endedPeriod}-${b.id.slice(-4)}`,
              roundNumber: endedPeriod,
              gameType: "BIG_SMALL",
              gameName: `WinGo ${mode.label}`,
              uid: user?.uid || "DEMO",
              displayName: user?.displayName || "Demo Member",
              wager: b.betAmount,
              payout,
              multiplier: b.betAmount > 0 ? Number((payout / b.betAmount).toFixed(2)) : 0,
              choice: `${b.select} (${mode.label})`,
              isWin,
              outcomeHash: Math.random().toString(16).slice(2, 18),
              createdAt: new Date().toISOString(),
            });

            return {
              ...b,
              contractAmount: contract,
              status: isWin ? ("WIN" as const) : ("LOSE" as const),
              winNumber: winNum,
              winAmount: payout,
              charge: fee,
              netWinAmount: isWin ? payout : -b.betAmount,
            };
          });

          totalPayoutAllModes = Number((totalPayoutAllModes + periodPayout).toFixed(2));

          if (mode.value === intervalValRef.current && !isBootCatchup) {
            popupToShow = {
              isWin: periodPayout > 0,
              winNumber: winNum,
              winSize,
              winColors,
              winAmount: Number(periodPayout.toFixed(2)),
              wagerAmount: Number(periodWager.toFixed(2)),
              period: endedPeriod,
              modeLabel: mode.label,
            };
          }
        });

        nextHistories[mode.value] = modeHistory;
        lastPeriodRef.current[mode.value] = info.period;
      });

      if (historiesChanged || betsChanged) {
        persistWinGo(nextBets, nextHistories);
        if (historiesChanged) setHistories(nextHistories);
        if (betsChanged) setMyBets(nextBets);
      }

      if (betsChanged) {
        const store = loadZayranStore();
        if (totalPayoutAllModes > 0) {
          const nextBal = Number((balanceRef.current + totalPayoutAllModes).toFixed(2));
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

        saveZayranStore({
          ...store,
          users: user
            ? store.users.map((u) =>
                u.id === user.id
                  ? {
                      ...u,
                      balance: Number((u.balance + totalPayoutAllModes).toFixed(2)),
                    }
                  : u
              )
            : store.users,
          gameHistory: [...newHistoryRecords, ...store.gameHistory].slice(0, 50),
        });
      }

      if (popupToShow) {
        const p = popupToShow as WinLossPopupData;
        if (p.isWin) gameAudio.wingoWin();
        else gameAudio.wingoLose();
        setWinLossModal(p);
      }
    },
    [persistWinGo]
  );

  // Master 1-second UTC-synced ticker + visibility/focus catch-up for all 4 rooms
  useEffect(() => {
    if (!mounted) return;
    // Immediately catch up any overdue PENDING bets loaded from localStorage on mount
    reconcileAllModes(Date.now(), true);

    const tick = () => {
      const now = Date.now();
      setNowMs(now);

      const active = MODES.find((m) => m.value === intervalValRef.current) || MODES[0];
      const activePrev = lastPeriodRef.current[active.value];
      const activeInfo = getCurrentPeriodInfo(active.sec, active.code, now);

      reconcileAllModes(now, false);

      if (activePrev && activePrev !== activeInfo.period) {
        gameAudio.wingoFinal();
      } else if (activeInfo.secondsLeft <= 5 && activeInfo.secondsLeft > 0) {
        gameAudio.wingoTick();
      }
    };

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        const now = Date.now();
        setNowMs(now);
        reconcileAllModes(now, false);
      }
    };

    const id = setInterval(tick, 1000);
    window.addEventListener("focus", onVisibilityOrFocus);
    document.addEventListener("visibilitychange", onVisibilityOrFocus);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", onVisibilityOrFocus);
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
    };
  }, [mounted, reconcileAllModes]);

  // Pagination & derived slices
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

  // Crisp DPR-scaled red trend line on Chart canvas
  chartPointRefs.current = [];
  useEffect(() => {
    if (activeTab !== "chart") return;
    const drawLine = () => {
      const canvas = chartCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const canvasRect = canvas.getBoundingClientRect();
      const points = chartPointRefs.current.slice(0, pagedChartHistory.length);
      if (points.length < 2) return;

      ctx.beginPath();
      let started = false;
      points.forEach((pt) => {
        if (!pt) return;
        const r = pt.getBoundingClientRect();
        const x = r.left - canvasRect.left + r.width / 2;
        const y = r.top - canvasRect.top + r.height / 2;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.strokeStyle = "#f23f3f";
      ctx.lineWidth = 1.3;
      ctx.lineJoin = "round";
      ctx.stroke();
    };

    const raf = requestAnimationFrame(drawLine);
    window.addEventListener("resize", drawLine);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", drawLine);
    };
  }, [activeTab, pagedChartHistory, chartPage, intervalVal]);

  // Chart statistics (last 100 periods)
  const chartStats = useMemo(() => {
    const sample = modeHistory.slice(0, 100);
    const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    return digits.map((d) => {
      const freq = sample.filter((r) => r.winNumber === d).length;
      const firstHit = sample.findIndex((r) => r.winNumber === d);
      const missing = firstHit === -1 ? sample.length : firstHit;
      let maxConsec = 0;
      let curConsec = 0;
      const gaps: number[] = [];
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
      const avgMissing =
        gaps.length > 0 ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : missing;
      return { digit: d, missing, avgMissing, freq, maxConsec };
    });
  }, [modeHistory]);

  const handleModeSwitch = (val: IntervalVal) => {
    if (val === intervalVal) return;
    gameAudio.click();
    setIntervalVal(val);
    setGamePage(1);
    setChartPage(1);
    setMyPage(1);
    setExpandedBetId(null);
    if (typeof window !== "undefined") {
      const nextUrl = `${window.location.pathname}?mode=${val}`;
      window.history.replaceState(null, "", nextUrl);
    }
  };

  const handleOpenBet = (choice: BetChoice) => {
    if (gamePaused) {
      showToast("error", "This game is currently paused by Admin.");
      return;
    }
    if (isCalculating) {
      showToast("error", "Betting is locked during the last 5 seconds.");
      return;
    }
    gameAudio.click();
    setBetOn(choice);
  };

  const handleRandomClick = async () => {
    if (isRandomSpinning || isCalculating || gamePaused) return;
    setIsRandomSpinning(true);
    // 60ms BDG roulette cycling feel (~2.2s snappy spin)
    const spins = 36;
    for (let i = 0; i < spins; i++) {
      setRandomHighlight(drawRandomDigit());
      if (i % 2 === 0) gameAudio.wingoRandomTick();
      await new Promise((r) => setTimeout(r, 60));
    }
    const finalDigit = drawRandomDigit();
    setRandomHighlight(finalDigit);
    gameAudio.click();
    await new Promise((r) => setTimeout(r, 180));
    setRandomHighlight(null);
    setIsRandomSpinning(false);
    const liveInfo = getCurrentPeriodInfo(activeMode.sec, activeMode.code, Date.now());
    if (liveInfo.secondsLeft > 5) {
      setBetOn(finalDigit);
    }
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
    if (total > balanceRef.current) {
      showToast("error", "Insufficient wallet balance.");
      return;
    }
    if (isCalculating) {
      setBetOn(null);
      showToast("error", "Betting window closed for this period.");
      return;
    }

    const fee = Number((total * 0.02).toFixed(2));
    const contract = Number((total - fee).toFixed(2));
    const selectLabel = String(betOn);
    const nextBalance = Number((balanceRef.current - total).toFixed(2));
    balanceRef.current = nextBalance;
    setBalance(nextBalance);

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

    const now = new Date();
    const newBet: MyBetItem = {
      id: `bet-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
      orderNumber: buildOrderNumber(now),
      period: currentPeriodInfo.period,
      interval: intervalVal,
      select: selectLabel,
      betAmount: total,
      quantity: betQty,
      contractAmount: contract,
      status: "PENDING",
      winAmount: 0,
      charge: fee,
      netWinAmount: 0,
      dateTime: now.toISOString(),
    };

    const nextBets = [newBet, ...myBetsRef.current];
    persistWinGo(nextBets, historiesRef.current);
    setMyBets(nextBets);
    setBetOn(null);
    gameAudio.wingoBetSuccess();
    showToast("success", "Bet Successful");
  };

  const handleRefreshWallet = () => {
    setRefreshSpin(true);
    const user = getSessionUser();
    if (user) {
      setBalance(user.balance);
      balanceRef.current = user.balance;
    }
    gameAudio.click();
    showToast("success", "Refresh succeeded");
    setTimeout(() => setRefreshSpin(false), 500);
  };

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("success", "Copy successful");
    } catch {
      showToast("error", "Unable to copy");
    }
  };

  const mins = Math.floor(currentPeriodInfo.secondsLeft / 60);
  const secs = currentPeriodInfo.secondsLeft % 60;
  const minStr = String(mins).padStart(2, "0");
  const secStr = String(secs).padStart(2, "0");
  const totalBetAmount = Number((betBase * betQty).toFixed(2));
  const betTheme = getBetTheme(betOn);

  return (
    <div className="min-h-screen bg-[#242424] text-[#F5F3F0] pb-16">
      {/* Toast Notification (exact BDG dark translucent centered pill) */}
      {toast && (
        <div
          className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[90] px-5 py-2.5 rounded-[8px] shadow-2xl text-[13px] font-medium text-white flex items-center justify-center animate-popup-zoom ${
            toast.type === "error" ? "bg-[#D23838]/95" : "bg-black/80"
          }`}
        >
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Top Dark Header (#3f3f3f matching BDG .navbar.main) */}
      <header className="sticky top-0 z-40 h-[50px] bg-[#3f3f3f] px-3 flex items-center justify-between border-b border-black/15">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-1.5 text-[#F5F3F0] hover:opacity-80 transition"
          aria-label="Back"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
        </button>

        <Link href="/" className="flex items-center justify-center" aria-label="Zayran Home">
          <WinGoHeaderLogo />
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSupportModal(true)}
            className="p-1 hover:opacity-85 transition"
            aria-label="Customer Service"
          >
            <WinGoSupportIcon />
          </button>
          <button
            type="button"
            onClick={toggleSound}
            className="p-1 hover:opacity-85 transition"
            aria-label={soundOn ? "Mute sound" : "Enable sound"}
          >
            <WinGoSoundIcon on={soundOn} />
          </button>
        </div>
      </header>

      {/* Curved Dark Hero Backdrop (.lottery-info.bg #333332) */}
      <div className="bg-[#333332] rounded-b-[28px] px-3.5 pt-2.5 pb-4 space-y-3">
        {/* Dark Wallet Card matching BDG walletbg-Cv5M5Kf3.png */}
        <div className="relative overflow-hidden bg-[#4D4D4C] rounded-[20px] px-4 py-4 shadow-lg text-center">
          {/* Abstract dark translucent circle shapes like walletbg */}
          <span
            className="pointer-events-none absolute -left-12 -top-8 w-36 h-36 rounded-full bg-[#646284]/25"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-[#5a5a7f]/25"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-center gap-2">
            <span
              id="spnwallet"
              className="text-[22px] font-bold text-[#F5F3F0] tabular-nums tracking-tight leading-none"
            >
              ₹{balance.toFixed(2)}
            </span>
            <button
              type="button"
              onClick={handleRefreshWallet}
              className="p-1 text-[#A8A5A1] hover:text-white transition"
              aria-label="Refresh balance"
            >
              <RefreshCw
                className={`w-[18px] h-[18px] transition-transform duration-500 ${
                  refreshSpin ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          <div className="relative z-10 mt-1.5 flex items-center justify-center gap-1.5 text-[13px] font-medium text-[#F5F3F0]">
            <Wallet className="w-4 h-4 text-[#d9ac4f]" />
            <span>Wallet balance</span>
          </div>

          <div className="relative z-10 mt-3.5 grid grid-cols-2 gap-4 px-2">
            <Link
              href="/wallet?tab=withdraw"
              className="h-[36px] rounded-full bg-[#D23838] text-white font-semibold text-[15px] flex items-center justify-center shadow-sm active:scale-[0.98] transition"
            >
              Withdraw
            </Link>
            <Link
              href="/wallet?tab=deposit"
              className="h-[36px] rounded-full bg-[#17B15E] text-white font-semibold text-[15px] flex items-center justify-center shadow-sm active:scale-[0.98] transition"
            >
              Deposit
            </Link>
          </div>
        </div>

        {/* Notice Marquee Bar matching BDG .noticeBar__container */}
        <div className="flex items-center gap-2.5 px-1 py-0.5">
          <Volume2 className="w-[18px] h-[18px] text-[#d9ac4f] shrink-0 fill-[#d9ac4f]/30" />
          <div className="flex-1 min-w-0 overflow-hidden">
            <div className="animate-wingo-marquee text-[12px] text-[#F5F3F0]/90 font-normal">
              <span className="pr-10">{announcement}</span>
              <span className="pr-10">{announcement}</span>
            </div>
          </div>
          <Link
            href="/rewards"
            className="wingo-notice-btn h-[24px] px-2.5 rounded-[6px] text-[11px] font-semibold text-[#292929] flex items-center gap-1 shrink-0 shadow-sm active:scale-95 transition"
          >
            <Flame className="w-3 h-3 fill-[#292929]" />
            <span>Detail</span>
          </Link>
        </div>

        {/* 4 Duration Tabs (.timer-cards on #4D4D4C) */}
        <div className="grid grid-cols-4 bg-[#4D4D4C] rounded-[12px] overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.22)]">
          {MODES.map((m) => {
            const active = intervalVal === m.value;
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => handleModeSwitch(m.value)}
                className={`py-2.5 px-1 flex flex-col items-center justify-center rounded-[12px] transition ${
                  active ? "wingo-tab-active text-[#8F5206] shadow" : "text-[#A8A5A1]"
                }`}
              >
                <WinGoClockIcon active={active} />
                <span className="text-[12px] leading-[1.15] mt-1 font-medium">WinGo</span>
                <span className="text-[12px] leading-[1.15] font-semibold">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Container */}
      <div className="px-3.5 pt-3 space-y-3">
        {gamePaused && (
          <div className="bg-amber-950/80 border border-amber-500/40 rounded-xl p-3 text-center space-y-1">
            <AlertTriangle className="w-5 h-5 text-amber-400 mx-auto" />
            <div className="text-xs font-bold text-amber-200">Game Paused by Admin</div>
            <div className="text-[11px] text-amber-300/80">
              Enable Royal Big Small in Admin Console to resume rounds.
            </div>
          </div>
        )}

        {/* Gold Notched Countdown Ticket Card (.TimeLeft__C matching wingoissue-yLGCv5i8.png) */}
        <div
          className="relative rounded-[12px] px-3.5 py-3 shadow-md grid grid-cols-2 items-center overflow-hidden"
          style={{
            background: "linear-gradient(180deg, #FAE59F 0%, #D9AC4F 65%, #C4933F 100%)",
          }}
        >
          {/* Top & Bottom Semicircular Ticket Cutouts matching #242424 page bg */}
          <span className="absolute left-1/2 -top-2.5 -translate-x-1/2 w-[18px] h-[18px] rounded-full bg-[#242424]" />
          <span className="absolute left-1/2 -bottom-2.5 -translate-x-1/2 w-[18px] h-[18px] rounded-full bg-[#242424]" />
          {/* Center Vertical Dashed Divider */}
          <span className="absolute left-1/2 top-3 bottom-3 -translate-x-1/2 border-l border-dashed border-[#8F5206]/45" />

          {/* Left Half: How to play + mode + recent 5 balls */}
          <div className="pr-2.5 space-y-1.5">
            <button
              id="howtoplayopen"
              type="button"
              onClick={() => {
                gameAudio.click();
                setShowHowToPlay(true);
              }}
              className="w-full max-w-[144px] h-[25px] px-2.5 rounded-full border border-[#333332]/85 text-[#8F5206] text-[11px] font-medium flex items-center justify-center gap-1.5 hover:bg-[#8F5206]/10 transition"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#8F5206]" />
              <span>How to play</span>
            </button>
            <div className="text-[12px] font-semibold text-[#8F5206]">
              WinGo {activeMode.label}
            </div>
            <div id="last5" className="flex items-center gap-[5px] pt-0.5">
              {modeHistory.slice(0, 5).map((item, idx) => (
                <div
                  key={`${item.period}-${idx === 0 ? ballAnimKey : "r"}`}
                  className={idx === 0 && ballAnimKey > 0 ? "animate-wingo-ball-drop" : ""}
                >
                  <WinGoBall num={item.winNumber} size={27} />
                </div>
              ))}
            </div>
          </div>

          {/* Right Half: Time remaining + 5 DARK digit boxes + UTC Period ID */}
          <div className="pl-2.5 text-right space-y-1.5">
            <div className="text-[12px] font-bold text-[#8F5206]">Time remaining</div>
            <div className="flex items-center justify-end gap-[4px] font-mono font-bold text-[19px] text-[#F5F3F0] tabular-nums">
              <span
                className="w-[22px] h-[31px] bg-[#333332] flex items-center justify-center shadow-sm"
                style={{ clipPath: "polygon(0 28%, 28% 0, 100% 0, 100% 100%, 0 100%)" }}
              >
                {minStr[0]}
              </span>
              <span className="w-[22px] h-[31px] bg-[#333332] flex items-center justify-center shadow-sm">
                {minStr[1]}
              </span>
              <span className="w-[15px] h-[31px] bg-[#333332] flex items-center justify-center shadow-sm">
                :
              </span>
              <span className="w-[22px] h-[31px] bg-[#333332] flex items-center justify-center shadow-sm">
                {secStr[0]}
              </span>
              <span
                className="w-[22px] h-[31px] bg-[#333332] flex items-center justify-center shadow-sm"
                style={{ clipPath: "polygon(0 0, 100% 0, 100% 72%, 72% 100%, 0 100%)" }}
              >
                {secStr[1]}
              </span>
            </div>
            <div
              id="spnPeriodCounterOne"
              className="text-[12px] font-bold text-[#8F5206] tabular-nums tracking-tight"
            >
              {currentPeriodInfo.period}
            </div>
          </div>
        </div>

        {/* Main Betting Panel (.Betting__C on #333332) */}
        <div className="relative bg-[#333332] rounded-[10px] p-3 space-y-3 shadow-md">
          {/* Last-5-Seconds Lock Overlay (.Betting__C-mark: #4D4D4C dark cards + #d9ac4f digits) */}
          {isCalculating && (
            <div
              id="pnl_disableloaderOne"
              className="absolute inset-0 z-30 bg-black/60 rounded-[10px] flex items-center justify-center gap-7"
            >
              <div
                key={`d0-${secStr}`}
                className="w-[106px] h-[156px] rounded-[16px] bg-[#4D4D4C] flex items-center justify-center text-[#d9ac4f] font-bold text-[108px] leading-none shadow-2xl tabular-nums animate-wingo-countdown-pop"
              >
                {secStr[0]}
              </div>
              <div
                key={`d1-${secStr}`}
                className="w-[106px] h-[156px] rounded-[16px] bg-[#4D4D4C] flex items-center justify-center text-[#d9ac4f] font-bold text-[108px] leading-none shadow-2xl tabular-nums animate-wingo-countdown-pop"
              >
                {secStr[1]}
              </div>
            </div>
          )}

          {/* Green / Violet / Red */}
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handleOpenBet("Green")}
              className="h-[36px] rounded-tr-[10px] rounded-bl-[10px] bg-[#17B15E] text-white text-[14px] font-medium shadow-sm active:scale-95 transition"
            >
              Green
            </button>
            <button
              type="button"
              onClick={() => handleOpenBet("Violet")}
              className="h-[36px] rounded-[5px] bg-[#9B48DB] text-white text-[14px] font-medium shadow-sm active:scale-95 transition"
            >
              Violet
            </button>
            <button
              type="button"
              onClick={() => handleOpenBet("Red")}
              className="h-[36px] rounded-tl-[10px] rounded-br-[10px] bg-[#D23838] text-white text-[14px] font-medium shadow-sm active:scale-95 transition"
            >
              Red
            </button>
          </div>

          {/* 0–9 Glossy 3D Balls on #242424 inset */}
          <div className="bg-[#242424] rounded-[10px] p-2.5 grid grid-cols-5 gap-y-2.5 gap-x-2">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleOpenBet(n)}
                className="flex items-center justify-center active:scale-90 transition"
              >
                <WinGoBall num={n} size={54} active={randomHighlight === n} />
              </button>
            ))}
          </div>

          {/* Random (RED outline) + Multipliers (dark #242424 inactive / #17B15E green active) */}
          <div className="flex items-center justify-between gap-1.5">
            <button
              id="random-btn"
              type="button"
              onClick={handleRandomClick}
              disabled={isRandomSpinning}
              className="px-3 h-[32px] rounded-[8px] border border-[#D23838] text-[#D23838] text-[13px] font-medium shrink-0 hover:bg-[#D23838]/10 active:scale-95 transition disabled:opacity-70"
            >
              Random
            </button>
            <div className="flex items-center gap-[5px] flex-1 justify-end overflow-x-auto no-scrollbar">
              {MULTIPLIERS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    gameAudio.click();
                    setBetQty(m);
                  }}
                  className={`h-[30px] min-w-[38px] px-1.5 rounded-[8px] text-[12px] font-medium transition shrink-0 ${
                    betQty === m
                      ? "bg-[#17B15E] text-white font-semibold"
                      : "bg-[#242424] text-[#A8A5A1]"
                  }`}
                >
                  X{m}
                </button>
              ))}
            </div>
          </div>

          {/* Joined Big (#DD9138) / Small (#5088D3) Pill Bar */}
          <div className="grid grid-cols-2 rounded-full overflow-hidden shadow-sm px-1">
            <button
              type="button"
              onClick={() => handleOpenBet("Big")}
              className="h-[38px] rounded-l-full bg-[#DD9138] text-white font-medium text-[16px] active:opacity-90 transition"
            >
              Big
            </button>
            <button
              type="button"
              onClick={() => handleOpenBet("Small")}
              className="h-[38px] rounded-r-full bg-[#5088D3] text-white font-medium text-[16px] active:opacity-90 transition"
            >
              Small
            </button>
          </div>
        </div>

        {/* 3 Bottom Record Navigation Tabs (.history .nav) */}
        <div className="grid grid-cols-3 gap-2.5 pt-0.5">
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
                onClick={() => {
                  gameAudio.click();
                  setActiveTab(tab.id);
                }}
                className={`h-[38px] rounded-[8px] text-[13px] transition shadow-[0_2px_3px_rgba(0,0,0,0.16)] ${
                  active
                    ? "wingo-gold-btn text-[#8F5206] font-semibold"
                    : "bg-[#333332] text-[#929292] font-normal"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Game History (.record) */}
        {activeTab === "game" && (
          <div className="rounded-[6px] overflow-hidden shadow-sm">
            <div className="bg-[#3A3947] text-white grid grid-cols-12 text-[12px] font-semibold py-3 px-3">
              <span className="col-span-5 text-center">Period</span>
              <span className="col-span-2 text-center">Number</span>
              <span className="col-span-3 text-center">Big Small</span>
              <span className="col-span-2 text-center">Color</span>
            </div>

            <div className="bg-[#333332] divide-y divide-[#292929]/70">
              {pagedGameHistory.map((row) => {
                const isBig = row.winNumber > 4;
                const colors = getWinColors(row.winNumber);
                return (
                  <div
                    key={row.period}
                    className="grid grid-cols-12 items-center py-2.5 px-3 text-[12px] text-[#F5F3F0]"
                  >
                    <span className="col-span-5 text-center tabular-nums truncate">
                      {row.period}
                    </span>
                    <span className="col-span-2 flex justify-center">
                      <span
                        className={`text-[24px] font-bold leading-none ${
                          row.winNumber === 0
                            ? "bg-gradient-to-b from-[#f23f3f] via-[#f23f3f] to-[#b659fe] bg-clip-text text-transparent"
                            : row.winNumber === 5
                            ? "bg-gradient-to-b from-[#47ba7c] via-[#47ba7c] to-[#ec4cdf] bg-clip-text text-transparent"
                            : row.winNumber % 2 === 1
                            ? "text-[#17B15E]"
                            : "text-[#D23838]"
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
                          className={`w-[10px] h-[10px] rounded-full ${
                            c === "Green"
                              ? "bg-[#47ba7c]"
                              : c === "Red"
                              ? "bg-[#f23f3f]"
                              : "bg-[#ec4cdf]"
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Pagination Footer */}
            <div className="bg-[#333332] border-t border-[#242424] py-4 px-4 flex items-center justify-center gap-8 text-[13px] text-[#A8A5A1]">
              <button
                type="button"
                disabled={gamePage <= 1}
                onClick={() => setGamePage((p) => Math.max(1, p - 1))}
                className={`w-[36px] h-[36px] rounded-[6px] flex items-center justify-center transition ${
                  gamePage <= 1 ? "bg-[#4D4D4C] text-[#A8A5A1]" : "bg-[#d9ac4f] text-[#8F5206]"
                }`}
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="tabular-nums font-medium text-[#F5F3F0]">
                {gamePage}/{gameTotalPages}
              </span>
              <button
                type="button"
                disabled={gamePage >= gameTotalPages}
                onClick={() => setGamePage((p) => Math.min(gameTotalPages, p + 1))}
                className={`w-[36px] h-[36px] rounded-[6px] flex items-center justify-center transition ${
                  gamePage >= gameTotalPages
                    ? "bg-[#4D4D4C] text-[#A8A5A1]"
                    : "bg-[#d9ac4f] text-[#8F5206]"
                }`}
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Chart (.t) matching BDG screenshot */}
        {activeTab === "chart" && (
          <div className="rounded-[6px] overflow-hidden shadow-sm">
            <div className="bg-[#3A3947] text-white grid grid-cols-12 text-[12px] font-semibold py-3 px-3">
              <span className="col-span-4 text-center">Period</span>
              <span className="col-span-8 text-center">Number</span>
            </div>

            {/* Statistic Summary Block (.t-b1) */}
            <div className="bg-[#333332] px-3 py-3 space-y-2.5 text-[12px] border-b border-[#242424]">
              <div className="flex items-center">
                <span className="w-[126px] text-[#F5F3F0] shrink-0">Statistic</span>
                <span className="text-[#F5F3F0]">(last 100 Periods)</span>
              </div>
              <div className="flex items-center">
                <span className="w-[126px] text-[#F5F3F0] shrink-0">Winning Numbers</span>
                <div className="flex-1 flex justify-between">
                  {chartStats.map((st) => (
                    <span
                      key={st.digit}
                      className="w-[19px] h-[19px] rounded-full border border-[#fd565c] text-[#fd565c] flex items-center justify-center text-[11px] tabular-nums"
                    >
                      {st.digit}
                    </span>
                  ))}
                </div>
              </div>
              {[
                { label: "Missing", values: chartStats.map((s) => s.missing) },
                { label: "Avg missing", values: chartStats.map((s) => s.avgMissing) },
                { label: "Frequency", values: chartStats.map((s) => s.freq) },
                { label: "Max consecutive", values: chartStats.map((s) => s.maxConsec) },
              ].map((statRow) => (
                <div key={statRow.label} className="flex items-center">
                  <span className="w-[126px] text-[#F5F3F0] shrink-0">{statRow.label}</span>
                  <div className="flex-1 flex justify-between text-[#A8A5A1] tabular-nums text-[12px]">
                    {statRow.values.map((val, i) => (
                      <span key={i} className="w-[19px] text-center">
                        {val}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Trend Rows + DPR-scaled Red Polyline Canvas */}
            <div className="relative bg-[#333332] divide-y divide-[#292929]/70">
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
                    <span className="col-span-5 text-[#F5F3F0] tabular-nums truncate pr-1 text-[11px]">
                      {row.period}
                    </span>
                    <div className="col-span-7 flex items-center justify-between gap-1">
                      <div className="flex items-center justify-between flex-1">
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
                          const hit = row.winNumber === digit;
                          const hitBg =
                            digit === 0
                              ? "linear-gradient(135deg, #fd565c 0% 50%, #ec4cdf 50% 100%)"
                              : digit === 5
                              ? "linear-gradient(to bottom right, #47ba7c 50%, #ec4cdf 50%)"
                              : digit % 2 === 1
                              ? "#47ba7c"
                              : "#fd565c";
                          return (
                            <div
                              key={digit}
                              ref={(el) => {
                                if (hit) chartPointRefs.current[rowIdx] = el;
                              }}
                              style={hit ? { background: hitBg } : undefined}
                              className={`w-[16px] h-[16px] rounded-full flex items-center justify-center text-[10px] tabular-nums relative ${
                                hit
                                  ? "z-20 text-white font-bold"
                                  : "border border-[#A8A5A1]/65 text-[#A8A5A1]"
                              }`}
                            >
                              {digit}
                            </div>
                          );
                        })}
                      </div>
                      <span
                        className={`w-[17px] h-[17px] rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 ml-1 ${
                          isBig ? "bg-[#f3bd14]" : "bg-[#609dec]"
                        }`}
                      >
                        {isBig ? "B" : "S"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Footer */}
            <div className="bg-[#333332] border-t border-[#242424] py-4 px-4 flex items-center justify-center gap-8 text-[13px] text-[#A8A5A1]">
              <button
                type="button"
                disabled={chartPage <= 1}
                onClick={() => setChartPage((p) => Math.max(1, p - 1))}
                className={`w-[36px] h-[36px] rounded-[6px] flex items-center justify-center transition ${
                  chartPage <= 1 ? "bg-[#4D4D4C] text-[#A8A5A1]" : "bg-[#d9ac4f] text-[#8F5206]"
                }`}
                aria-label="Previous chart page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="tabular-nums font-medium text-[#F5F3F0]">
                {chartPage}/{gameTotalPages}
              </span>
              <button
                type="button"
                disabled={chartPage >= gameTotalPages}
                onClick={() => setChartPage((p) => Math.min(gameTotalPages, p + 1))}
                className={`w-[36px] h-[36px] rounded-[6px] flex items-center justify-center transition ${
                  chartPage >= gameTotalPages
                    ? "bg-[#4D4D4C] text-[#A8A5A1]"
                    : "bg-[#d9ac4f] text-[#8F5206]"
                }`}
                aria-label="Next chart page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: My History (.my_r matching step_131 & step_159) */}
        {activeTab === "my" && (
          <div className="bg-[#333332] rounded-[10px] overflow-hidden shadow-sm">
            <div className="px-3.5 py-3 flex justify-end">
              <Link
                href="/history"
                className="px-3 py-1 rounded-[10px] border border-[#d9ac4f] text-[#d9ac4f] text-[12px] font-medium flex items-center gap-1 hover:bg-[#d9ac4f]/10 transition"
              >
                <span>Detail</span>
                <span className="w-4 h-4 rounded-full border border-[#d9ac4f] flex items-center justify-center">
                  <ChevronRight className="w-3 h-3" />
                </span>
              </Link>
            </div>

            {pagedMyBets.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#A8A5A1]">
                No bets placed in WinGo {activeMode.label} yet.
              </div>
            ) : (
              <div className="divide-y divide-[#242424]">
                {pagedMyBets.map((bet) => {
                  const isExpanded = expandedBetId === bet.id;
                  const winNum = bet.winNumber ?? 0;
                  const winColors = getWinColors(winNum);
                  const isBig = winNum > 4;
                  const isSuccess = bet.status === "WIN";
                  const isPending = bet.status === "PENDING";
                  const contractAmt =
                    typeof bet.contractAmount === "number"
                      ? bet.contractAmount
                      : Number((bet.betAmount - bet.charge).toFixed(2));
                  const badgeText = getChoiceBadgeText(bet.select);

                  return (
                    <div key={bet.id}>
                      <button
                        type="button"
                        onClick={() => setExpandedBetId(isExpanded ? null : bet.id)}
                        className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-white/[0.03] transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-[46px] h-[42px] rounded-[10px] flex items-center justify-center text-white font-semibold text-[12px] shrink-0 shadow"
                            style={{ background: getChoiceBadgeBg(bet.select) }}
                          >
                            {badgeText}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[13px] font-medium text-[#F5F3F0] tabular-nums">
                              {bet.period}
                            </div>
                            <div className="text-[11px] text-[#A8A5A1] mt-1 tabular-nums">
                              {formatOrderTime(bet.dateTime)}
                            </div>
                          </div>
                        </div>

                        {/* Exact BDG behavior: right side is blank while Pending/Unpaid */}
                        {!isPending && (
                          <div className="text-right shrink-0">
                            <div
                              className={`inline-flex items-center justify-center min-w-[74px] h-[24px] px-2.5 rounded-[5px] border text-[11px] font-medium ${
                                isSuccess
                                  ? "border-[#17B15E] text-[#17B15E]"
                                  : "border-[#D23838] text-[#D23838]"
                              }`}
                            >
                              {isSuccess ? "Win" : "Lose"}
                            </div>
                            <div
                              className={`text-[13px] font-semibold tabular-nums mt-1 ${
                                isSuccess ? "text-[#13c164]" : "text-[#D23838]"
                              }`}
                            >
                              {isSuccess
                                ? `+₹${bet.winAmount.toFixed(2)}`
                                : `-₹${bet.betAmount.toFixed(2)}`}
                            </div>
                          </div>
                        )}
                      </button>

                      {/* Exact 11-line BDG Details Panel (.list-detail) */}
                      {isExpanded && (
                        <div className="px-3.5 pb-4 pt-2 space-y-2 bg-[#333332] text-[13px]">
                          <div className="text-[15px] font-medium text-[#F5F3F0] pb-1">
                            Details
                          </div>

                          {/* 1. Order number (2-line with copy icon) */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 py-2">
                            <div className="text-[#F5F3F0]">Order number</div>
                            <div className="flex items-center justify-between gap-2 mt-1">
                              <span className="text-[#A8A5A1] text-[12px] font-mono break-all">
                                {bet.orderNumber}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void handleCopyText(bet.orderNumber);
                                }}
                                className="text-[#A8A5A1] hover:text-white shrink-0 p-0.5"
                                aria-label="Copy order number"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* 2. Period */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 h-[30px] flex items-center justify-between">
                            <span className="text-[#F5F3F0]">Period</span>
                            <span className="text-[#A8A5A1] tabular-nums">{bet.period}</span>
                          </div>

                          {/* 3. Purchase amount */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 h-[30px] flex items-center justify-between">
                            <span className="text-[#F5F3F0]">Purchase amount</span>
                            <span className="text-[#A8A5A1] tabular-nums">
                              ₹{bet.betAmount.toFixed(2)}
                            </span>
                          </div>

                          {/* 4. Quantity */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 h-[30px] flex items-center justify-between">
                            <span className="text-[#F5F3F0]">Quantity</span>
                            <span className="text-[#A8A5A1] tabular-nums">{bet.quantity}</span>
                          </div>

                          {/* 5. Amount after tax (Contract amount in red #D23838!) */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 h-[30px] flex items-center justify-between">
                            <span className="text-[#F5F3F0]">Amount after tax</span>
                            <span className="text-[#D23838] tabular-nums">
                              ₹{contractAmt.toFixed(2)}
                            </span>
                          </div>

                          {/* 6. Tax */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 h-[30px] flex items-center justify-between">
                            <span className="text-[#F5F3F0]">Tax</span>
                            <span className="text-[#A8A5A1] tabular-nums">
                              ₹{bet.charge.toFixed(2)}
                            </span>
                          </div>

                          {/* 7. Result */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 h-[30px] flex items-center justify-between">
                            <span className="text-[#F5F3F0]">Result</span>
                            {isPending ? (
                              <span className="text-[#A8A5A1]">--</span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <span className="text-[#A8A5A1] tabular-nums">{winNum}</span>
                                {winColors.map((c) => (
                                  <span
                                    key={c}
                                    className={
                                      c === "Green"
                                        ? "text-[#47ba7c]"
                                        : c === "Red"
                                        ? "text-[#f23f3f]"
                                        : "text-[#ec4cdf]"
                                    }
                                  >
                                    {c}
                                  </span>
                                ))}
                                <span className={isBig ? "text-[#f3bd14]" : "text-[#609dec]"}>
                                  {isBig ? "Big" : "Small"}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* 8. Select */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 h-[30px] flex items-center justify-between">
                            <span className="text-[#F5F3F0]">Select</span>
                            <span className="text-[#A8A5A1]">{bet.select}</span>
                          </div>

                          {/* 9. Status (exact BDG: Win / Lose / Unpaid) */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 h-[30px] flex items-center justify-between">
                            <span className="text-[#F5F3F0]">Status</span>
                            <span
                              className={
                                isPending
                                  ? "text-[#A8A5A1]"
                                  : isSuccess
                                  ? "text-[#17B15E]"
                                  : "text-[#D23838]"
                              }
                            >
                              {isPending ? "Unpaid" : isSuccess ? "Win" : "Lose"}
                            </span>
                          </div>

                          {/* 10. Win/lose (exact BDG: "+ ₹1.96" / "-₹1.00" / "--") */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 h-[30px] flex items-center justify-between">
                            <span className="text-[#F5F3F0]">Win/lose</span>
                            <span
                              className={`tabular-nums ${
                                isPending
                                  ? "text-[#A8A5A1]"
                                  : isSuccess
                                  ? "text-[#17B15E]"
                                  : "text-[#D23838]"
                              }`}
                            >
                              {isPending
                                ? "--"
                                : isSuccess
                                ? `+ ₹${bet.winAmount.toFixed(2)}`
                                : `-₹${bet.betAmount.toFixed(2)}`}
                            </span>
                          </div>

                          {/* 11. Order time */}
                          <div className="bg-[#4D4D4C] rounded-[5px] px-2.5 h-[30px] flex items-center justify-between">
                            <span className="text-[#F5F3F0]">Order time</span>
                            <span className="text-[#A8A5A1] tabular-nums">
                              {formatOrderTime(bet.dateTime)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="border-t border-[#242424] py-4 px-4 flex items-center justify-center gap-8 text-[13px] text-[#A8A5A1]">
              <button
                type="button"
                disabled={myPage <= 1}
                onClick={() => setMyPage((p) => Math.max(1, p - 1))}
                className={`w-[36px] h-[36px] rounded-[6px] flex items-center justify-center transition ${
                  myPage <= 1 ? "bg-[#4D4D4C] text-[#A8A5A1]" : "bg-[#d9ac4f] text-[#8F5206]"
                }`}
                aria-label="Previous history page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="tabular-nums font-medium text-[#F5F3F0]">
                {modeMyBets.length === 0 ? 0 : myPage}/{myTotalPages}
              </span>
              <button
                type="button"
                disabled={myPage >= myTotalPages}
                onClick={() => setMyPage((p) => Math.min(myTotalPages, p + 1))}
                className={`w-[36px] h-[36px] rounded-[6px] flex items-center justify-center transition ${
                  myPage >= myTotalPages
                    ? "bg-[#4D4D4C] text-[#A8A5A1]"
                    : "bg-[#d9ac4f] text-[#8F5206]"
                }`}
                aria-label="Next history page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Betting Bottom-Sheet Drawer matching step_129.png (color-coded per bet!) */}
      {betOn !== null && (
        <div
          id="bet-overlay"
          className="fixed inset-0 z-50 bg-black/55 flex items-end justify-center"
          onClick={() => setBetOn(null)}
        >
          <div
            id="bet-modal"
            className="w-full max-w-[430px] bg-[#333332] rounded-t-[16px] overflow-hidden shadow-2xl animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dynamic Colored V-Notch Header */}
            <div
              className="relative pt-4 pb-10 px-4 text-center"
              style={{
                background: betTheme.headerBg,
                clipPath: "polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%)",
              }}
            >
              <div className="text-[15px] font-medium text-white">WinGo {activeMode.label}</div>
              <div className="mt-2.5 mx-auto w-[290px] h-[28px] rounded-[5px] bg-white flex items-center justify-center text-[13px] font-semibold text-[#292929] shadow-sm">
                Select {String(betOn)}
              </div>
            </div>

            {/* Drawer Body */}
            <div className="px-4 pb-5 pt-2 space-y-4 text-[14px] bg-[#333332]">
              {/* Balance chips */}
              <div className="flex items-center justify-between">
                <span className="text-[#F5F3F0] font-normal">Balance</span>
                <div className="flex items-center gap-1.5">
                  {BALANCES.map((v) => {
                    const active = betBase === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => {
                          gameAudio.click();
                          setBetBase(v);
                        }}
                        style={active ? { background: betTheme.accent } : undefined}
                        className={`px-3 py-1.5 rounded-[5px] text-[13px] font-medium transition ${
                          active ? "text-white font-semibold" : "bg-[#4D4D4C] text-[#A8A5A1]"
                        }`}
                      >
                        {v}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity stepper */}
              <div className="flex items-center justify-between">
                <span className="text-[#F5F3F0] font-normal">Quantity</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBetQty((q) => Math.max(1, q - 1))}
                    style={{ background: betTheme.accent }}
                    className="w-[30px] h-[30px] rounded-[5px] text-white font-bold text-lg flex items-center justify-center active:scale-90 transition"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={betQty}
                    onChange={(e) => setBetQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-[84px] h-[30px] rounded-[4px] bg-[#242424] border border-[#4D4D4C] text-[#F5F3F0] text-center text-[14px] font-medium outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setBetQty((q) => q + 1)}
                    style={{ background: betTheme.accent }}
                    className="w-[30px] h-[30px] rounded-[5px] text-white font-bold text-lg flex items-center justify-center active:scale-90 transition"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Multiplier chips */}
              <div className="flex items-center justify-end gap-1.5 flex-wrap">
                {MULTIPLIERS.map((m) => {
                  const active = betQty === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        gameAudio.click();
                        setBetQty(m);
                      }}
                      style={active ? { background: betTheme.accent } : undefined}
                      className={`px-2.5 py-1.5 rounded-[5px] text-[13px] font-medium transition ${
                        active ? "text-white font-semibold" : "bg-[#4D4D4C] text-[#A8A5A1]"
                      }`}
                    >
                      X{m}
                    </button>
                  );
                })}
              </div>

              {/* Agreement checkbox + Red 《Pre-sale rules》 */}
              <div className="flex items-center gap-2 pt-1 text-[12px]">
                <button
                  type="button"
                  onClick={() => setBetAgreed((a) => !a)}
                  className="flex items-center gap-2 text-[#A8A5A1]"
                >
                  <span
                    className={`w-[20px] h-[20px] rounded-full flex items-center justify-center border transition ${
                      betAgreed
                        ? "bg-[#d9ac4f] border-[#d9ac4f] text-white"
                        : "border-[#666462] bg-transparent text-transparent"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                  <span>I agree</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPresaleRules(true)}
                  className="text-[#fd565c] font-normal hover:underline"
                >
                  《Pre-sale rules》
                </button>
              </div>
            </div>

            {/* Footer Cancel | Total amount */}
            <div className="grid grid-cols-3 h-[42px] text-[14px] font-medium">
              <button
                id="bet-modal-cancel"
                type="button"
                onClick={() => setBetOn(null)}
                className="bg-[#4D4D4C] text-[#A8A5A1]"
              >
                Cancel
              </button>
              <button
                id="bet-btn"
                type="button"
                disabled={!betAgreed}
                onClick={handlePlaceBet}
                style={{ background: betTheme.accent }}
                className="col-span-2 text-white font-semibold tabular-nums disabled:opacity-50 transition"
              >
                Total amount ₹{totalBetAmount.toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* How to Play Modal matching step_22_shot_4.png */}
      {showHowToPlay && (
        <div
          id="howtoplay"
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
          onClick={() => setShowHowToPlay(false)}
        >
          <div
            id="howtoplaymodal"
            className="w-full max-w-[308px] bg-[#242424] rounded-[14px] overflow-hidden shadow-2xl animate-popup-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="py-3 text-center text-[15px] font-semibold text-white wingo-gold-gradient">
              · {activeMode.ruleTitle} ·
            </div>
            <div className="p-4 max-h-[300px] overflow-y-auto text-[13px] leading-relaxed text-[#F5F3F0] space-y-3">
              <p>
                {activeMode.sec < 60
                  ? `${activeMode.sec} seconds`
                  : `${activeMode.value} minutes`}{" "}
                1 issue, {activeMode.sec - 5} seconds to order, 5 seconds waiting for the draw. It
                opens all day. The total number of trade is {activeMode.drawsPerDay} issues.
              </p>
              <p>
                If you spend 100 to trade, after deducting 2 service fee, your contract amount is
                98:
              </p>
              <p>
                1. Select green: if the result shows 1,3,7,9 you will get (98*2) 196; If the result
                shows 5, you will get (98*1.5) 147
              </p>
              <p>
                2. Select red: if the result shows 2,4,6,8 you will get (98*2) 196; If the result
                shows 0, you will get (98*1.5) 147
              </p>
              <p>3. Select violet: if the result shows 0 or 5, you will get (98*4.5) 441</p>
              <p>
                4. Select number: if the result is the same as the number you selected, you will get
                (98*9) 882
              </p>
              <p>5. Select big: if the result shows 5,6,7,8,9 you will get (98*2) 196</p>
              <p>6. Select small: if the result shows 0,1,2,3,4 you will get (98*2) 196</p>
            </div>
            <div className="py-3.5 px-6 flex justify-center bg-[#242424]">
              <button
                id="howtoplayclose"
                type="button"
                onClick={() => setShowHowToPlay(false)}
                className="w-[180px] h-[36px] rounded-full wingo-gold-btn text-white font-semibold text-[14px] shadow"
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
            className="w-full max-w-[308px] bg-[#242424] rounded-[14px] overflow-hidden shadow-2xl animate-popup-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="py-3 px-4 flex items-center justify-between text-[14px] font-semibold text-white wingo-gold-gradient">
              <span>《Pre-sale rules》</span>
              <button type="button" onClick={() => setShowPresaleRules(false)} aria-label="Close">
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
            <div className="p-4 text-[12px] text-[#F5F3F0]/90 space-y-2 leading-relaxed">
              <p>
                In order to protect the legitimate rights and interests of users participating in
                the pre-sale and maintain the normal operation order of the pre-sale, these rules
                are formulated in accordance with relevant agreements and platform rules.
              </p>
              <p>
                1. All WinGo orders deduct a 2% service fee; payouts multiply the remaining 98%
                contract amount.
              </p>
              <p>
                2. Betting locks 5 seconds before each draw to lock the pool and calculate outcomes.
              </p>
              <p>
                3. Results settle automatically at 00:00 and update My history &amp; Wallet balance.
              </p>
            </div>
            <div className="pb-4 flex justify-center">
              <button
                type="button"
                onClick={() => setShowPresaleRules(false)}
                className="px-10 h-[34px] rounded-full wingo-gold-btn text-white font-semibold text-[13px] shadow"
              >
                I know
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Support Quick Modal */}
      {showSupportModal && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShowSupportModal(false)}
        >
          <div
            className="w-full max-w-[300px] bg-[#333332] rounded-[14px] overflow-hidden shadow-2xl animate-popup-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="py-3 px-4 flex items-center justify-between text-[14px] font-semibold text-white wingo-gold-gradient">
              <span className="flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4" /> Customer Service
              </span>
              <button type="button" onClick={() => setShowSupportModal(false)} aria-label="Close">
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
            <div className="p-4 text-center space-y-3 text-[13px] text-[#F5F3F0]">
              <p className="text-[#A8A5A1]">
                Need help with WinGo rounds or wallet credits? Reach our support desk:
              </p>
              <div className="bg-[#4D4D4C] rounded-lg px-3 py-2 font-semibold text-[#FAE59F] flex items-center justify-between">
                <span className="truncate">{supportHandle}</span>
                <button
                  type="button"
                  onClick={() => void handleCopyText(supportHandle)}
                  className="text-white/80 hover:text-white ml-2"
                  aria-label="Copy support handle"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                className="w-full h-[36px] rounded-full wingo-gold-btn text-[#8F5206] font-bold text-[13px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exact BDG Win / Loss Popup Modal (#winonemodal) */}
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
