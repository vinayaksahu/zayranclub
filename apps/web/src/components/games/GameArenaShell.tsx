"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Volume2,
  VolumeX,
  ShieldCheck,
  Wallet,
  AlertTriangle,
  X,
  HelpCircle,
} from "lucide-react";
import { gameAudio } from "@/lib/game-audio";
import {
  GameType,
  ManagedGame,
  getSessionUser,
  loadZayranStore,
} from "@/lib/zayran-store";

export function useSyncedGameMeta(gameType: GameType, fallback: {
  name: string;
  minWager: number;
  maxWager: number;
  rtp: number;
  houseEdge: number;
}) {
  const [balance, setBalance] = useState(10000);
  const [meta, setMeta] = useState<ManagedGame | null>(null);
  const [currency, setCurrency] = useState("₹");

  useEffect(() => {
    const sync = () => {
      const store = loadZayranStore();
      const user = getSessionUser();
      if (user) {
        setBalance(user.balance);
      } else {
        setBalance(10000);
      }
      setCurrency(store.platform.currencySymbol || "₹");
      const matched = store.games.find((g) => g.type === gameType);
      setMeta(matched || null);
    };
    sync();
    window.addEventListener("zayran-store-change", sync);
    window.addEventListener("zayran-auth-change", sync);
    return () => {
      window.removeEventListener("zayran-store-change", sync);
      window.removeEventListener("zayran-auth-change", sync);
    };
  }, [gameType]);

  return {
    balance,
    setBalance,
    currency,
    isActive: meta ? meta.isActive : true,
    name: meta?.name || fallback.name,
    minWager: meta?.minWager ?? fallback.minWager,
    maxWager: meta?.maxWager ?? fallback.maxWager,
    rtp: meta?.rtp ?? fallback.rtp,
    houseEdge: meta?.houseEdge ?? fallback.houseEdge,
    config: meta?.config || {},
  };
}

interface GameArenaShellProps {
  title: string;
  subtitle: string;
  accentClass: string;
  bgClass: string;
  balance: number;
  currency: string;
  isActive: boolean;
  lastHash?: string;
  rulesLines: string[];
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function GameArenaShell({
  title,
  subtitle,
  accentClass,
  bgClass,
  balance,
  currency,
  isActive,
  lastHash,
  rulesLines,
  headerRight,
  children,
}: GameArenaShellProps) {
  const router = useRouter();
  const [muted, setMuted] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    gameAudio.setMuted(next);
    if (!next) gameAudio.click();
  };

  return (
    <div className={`min-h-screen w-full ${bgClass} text-white flex flex-col`}>
      {/* Compact Game Topbar */}
      <header className="sticky top-0 z-40 h-12 px-2.5 flex items-center justify-between gap-2 bg-black/55 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition shrink-0"
            aria-label="Back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className={`text-sm font-black tracking-tight truncate ${accentClass}`}>
                {title}
              </span>
              <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/10 text-white/75 shrink-0">
                Demo
              </span>
            </div>
            <div className="text-[10px] text-white/55 truncate leading-none">{subtitle}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headerRight}
          <Link
            href="/wallet"
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-extrabold tabular-nums"
          >
            <Wallet className="w-3 h-3" />
            <span>
              {currency}
              {balance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setShowInfo(true)}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
            aria-label="Rules and fairness"
          >
            <HelpCircle className="w-3.5 h-3.5 text-white/80" />
          </button>
          <button
            type="button"
            onClick={toggleMute}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
            aria-label={muted ? "Unmute sound" : "Mute sound"}
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-300" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-white/80" />
            )}
          </button>
        </div>
      </header>

      {/* Paused Gate */}
      {!isActive && (
        <div className="mx-3 mt-3 p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center gap-2.5 text-amber-200 text-xs">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400" />
          <div>
            <div className="font-bold">Room Paused by Admin</div>
            <div className="text-[11px] opacity-85">
              Re-enable this room in Admin Games Management to resume play.
            </div>
          </div>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 flex flex-col px-2.5 py-2.5 gap-2.5 pb-6">{children}</div>

      {/* Rules & Fairness Modal */}
      {showInfo && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] rounded-2xl bg-[#18181f] border border-white/15 p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-extrabold">{title} — How to Play</span>
              </div>
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-1.5 text-xs text-white/80 list-disc pl-4 leading-relaxed">
              {rulesLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold">
                Provably-Fair Round Hash (Virtual Demo)
              </div>
              <div className="font-mono text-[11px] text-white/75 break-all">
                {lastHash || "Start a round to generate CSPRNG hash"}
              </div>
            </div>
            <div className="text-[10px] text-white/45 text-center">
              ZayranClub uses virtual demo credits only. No real money is wagered.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
