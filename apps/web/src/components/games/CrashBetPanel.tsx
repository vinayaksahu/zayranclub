"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import { BetSlotState, CrashPhase } from "./useCrashEngine";

interface CrashBetPanelProps {
  slot: BetSlotState;
  phase: CrashPhase;
  multiplier: number;
  minWager: number;
  maxWager: number;
  currency: string;
  accentStyle: "aviator" | "lucky-jet";
  onUpdate: (
    patch: Partial<
      Pick<BetSlotState, "wagerInput" | "mode" | "autoBet" | "autoCashoutEnabled" | "autoCashoutTarget">
    >
  ) => void;
  onBet: () => void;
  onCancel: () => void;
  onCashout: () => void;
}

const PRESETS = [10, 100, 500, 1000];

export function CrashBetPanel({
  slot,
  phase,
  multiplier,
  minWager,
  maxWager,
  currency,
  accentStyle,
  onUpdate,
  onBet,
  onCancel,
  onCashout,
}: CrashBetPanelProps) {
  const wagerNum = Math.max(minWager, Math.min(maxWager, Number(slot.wagerInput) || minWager));
  const locked = slot.status === "ACTIVE" || slot.status === "QUEUED";

  const stepWager = (delta: number) => {
    if (locked) return;
    const next = Math.max(minWager, Math.min(maxWager, wagerNum + delta));
    onUpdate({ wagerInput: String(next) });
  };

  const betBtnGrad =
    accentStyle === "aviator"
      ? "bg-gradient-to-b from-[#28c85a] to-[#17963f] hover:brightness-110 shadow-[0_4px_16px_rgba(40,200,90,0.35)]"
      : "bg-gradient-to-b from-[#8b5cf6] to-[#6d28d9] hover:brightness-110 shadow-[0_4px_16px_rgba(139,92,246,0.4)]";

  const cardBg =
    accentStyle === "aviator"
      ? "bg-[#1b1c20] border-white/10"
      : "bg-[#1a1333] border-violet-400/20";

  const activePill =
    accentStyle === "aviator"
      ? "bg-[#2c2d34] text-white"
      : "bg-violet-500/35 text-violet-100";

  const potential = Number((slot.activeWager * multiplier).toFixed(2));

  return (
    <div className={`rounded-2xl border p-2.5 space-y-2 ${cardBg}`}>
      {/* Mode Switch */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-black/40 p-0.5 text-[10px] font-bold">
          <button
            type="button"
            onClick={() => onUpdate({ mode: "MANUAL" })}
            className={`px-3 py-1 rounded-full transition ${
              slot.mode === "MANUAL" ? activePill : "text-white/55"
            }`}
          >
            Bet
          </button>
          <button
            type="button"
            onClick={() => onUpdate({ mode: "AUTO" })}
            className={`px-3 py-1 rounded-full transition ${
              slot.mode === "AUTO" ? activePill : "text-white/55"
            }`}
          >
            Auto
          </button>
        </div>
        <span className="text-[10px] text-white/45 font-semibold">
          Panel {slot.id + 1} • {currency}
          {minWager}–{maxWager.toLocaleString("en-IN")}
        </span>
      </div>

      {/* Main Controls Row */}
      <div className="grid grid-cols-12 gap-2 items-stretch">
        {/* Left: Stepper + Presets */}
        <div className="col-span-6 space-y-1.5">
          <div className="flex items-center justify-between bg-black/50 border border-white/10 rounded-full px-1 py-1">
            <button
              type="button"
              disabled={locked}
              onClick={() => stepWager(-10)}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center disabled:opacity-40"
              aria-label="Decrease bet"
            >
              <Minus className="w-3 h-3" />
            </button>
            <input
              type="number"
              min={minWager}
              max={maxWager}
              disabled={locked}
              value={slot.wagerInput}
              onChange={(e) => onUpdate({ wagerInput: e.target.value })}
              className="w-full bg-transparent text-center text-sm font-extrabold tabular-nums focus:outline-none disabled:opacity-70"
            />
            <button
              type="button"
              disabled={locked}
              onClick={() => stepWager(10)}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center disabled:opacity-40"
              aria-label="Increase bet"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {PRESETS.map((amt) => (
              <button
                key={amt}
                type="button"
                disabled={locked}
                onClick={() => onUpdate({ wagerInput: String(Math.min(maxWager, Math.max(minWager, amt))) })}
                className="py-1 rounded-full bg-white/8 hover:bg-white/15 text-[10px] font-bold text-white/85 tabular-nums disabled:opacity-40"
              >
                {amt}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Primary Action Button */}
        <div className="col-span-6 flex">
          {slot.status === "ACTIVE" && phase === "RUNNING" ? (
            <button
              type="button"
              onClick={onCashout}
              className="w-full rounded-xl bg-gradient-to-b from-[#ffb534] to-[#e07d08] hover:brightness-110 active:scale-[0.98] transition text-black font-black flex flex-col items-center justify-center shadow-[0_4px_16px_rgba(255,168,30,0.4)] py-2"
            >
              <span className="text-[11px] uppercase tracking-wider">Cash Out</span>
              <span className="text-base tabular-nums leading-tight">
                {currency}
                {potential.toFixed(2)}
              </span>
            </button>
          ) : slot.status === "QUEUED" ? (
            <button
              type="button"
              onClick={onCancel}
              className="w-full rounded-xl bg-gradient-to-b from-[#ef4444] to-[#b91c1c] hover:brightness-110 active:scale-[0.98] transition text-white font-black flex flex-col items-center justify-center shadow-[0_4px_14px_rgba(239,68,68,0.35)] py-2"
            >
              <span className="text-sm uppercase tracking-wide">Cancel</span>
              <span className="text-[10px] text-white/85">
                {phase === "WAITING" ? "Starting soon" : "Queued for next round"}
              </span>
            </button>
          ) : slot.status === "CASHED_OUT" ? (
            <div className="w-full rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex flex-col items-center justify-center py-2">
              <span className="text-[10px] uppercase font-bold">
                Won @ {slot.cashoutMultiplier?.toFixed(2)}x
              </span>
              <span className="text-sm font-black tabular-nums">
                +{currency}
                {slot.payout.toFixed(2)}
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onBet}
              className={`w-full rounded-xl active:scale-[0.98] transition text-white font-black flex flex-col items-center justify-center py-2 ${betBtnGrad}`}
            >
              <span className="text-sm uppercase tracking-wide">Bet</span>
              <span className="text-xs opacity-90 tabular-nums">
                {currency}
                {wagerNum.toFixed(2)}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Auto controls */}
      {slot.mode === "AUTO" && (
        <div className="pt-1.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]">
          <label className="flex items-center gap-1.5 text-white/80 cursor-pointer">
            <input
              type="checkbox"
              checked={slot.autoBet}
              onChange={(e) => onUpdate({ autoBet: e.target.checked })}
              className="accent-emerald-400"
            />
            <span>Auto Bet</span>
          </label>
          <label className="flex items-center gap-1.5 text-white/80 cursor-pointer">
            <input
              type="checkbox"
              checked={slot.autoCashoutEnabled}
              onChange={(e) => onUpdate({ autoCashoutEnabled: e.target.checked })}
              className="accent-amber-400"
            />
            <span>Auto Cash</span>
            <input
              type="number"
              step="0.1"
              min="1.05"
              max="500"
              value={slot.autoCashoutTarget}
              onChange={(e) => onUpdate({ autoCashoutTarget: e.target.value })}
              className="w-16 px-1.5 py-0.5 rounded bg-black/50 border border-white/15 text-right font-bold tabular-nums text-white"
            />
            <span className="text-white/55">x</span>
          </label>
        </div>
      )}
    </div>
  );
}
