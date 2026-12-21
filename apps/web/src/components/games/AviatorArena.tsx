"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { GameArenaShell, useSyncedGameMeta } from "./GameArenaShell";
import { CrashBetPanel } from "./CrashBetPanel";
import { useCrashEngine } from "./useCrashEngine";

const SEED_HISTORY = [1.42, 3.84, 1.08, 12.6, 2.15, 1.79, 5.4, 1.01, 2.91, 18.2, 1.33, 4.12];

function multBadgeClass(m: number) {
  if (m >= 10) return "bg-pink-500/20 text-pink-300 border-pink-400/35";
  if (m >= 2) return "bg-purple-500/20 text-purple-300 border-purple-400/35";
  return "bg-sky-500/20 text-sky-300 border-sky-400/35";
}

function drawAircraft(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  propPhase: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  // Subtle glow aura
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
  glow.addColorStop(0, "rgba(229, 5, 57, 0.35)");
  glow.addColorStop(1, "rgba(229, 5, 57, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();

  // Rear stabilizer fin
  ctx.fillStyle = "#c40430";
  ctx.beginPath();
  ctx.moveTo(-24, -2);
  ctx.lineTo(-30, -14);
  ctx.lineTo(-17, -4);
  ctx.closePath();
  ctx.fill();

  // Fuselage
  ctx.fillStyle = "#e50539";
  ctx.beginPath();
  ctx.moveTo(-26, 2);
  ctx.quadraticCurveTo(-14, -9, 10, -7);
  ctx.quadraticCurveTo(26, -6, 29, 1);
  ctx.quadraticCurveTo(26, 8, 8, 8);
  ctx.lineTo(-24, 5);
  ctx.closePath();
  ctx.fill();

  // Metallic highlight stripe
  ctx.strokeStyle = "#ff8fa8";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-20, 1);
  ctx.quadraticCurveTo(2, -3, 22, 0);
  ctx.stroke();

  // Cockpit canopy
  ctx.fillStyle = "#f9fafb";
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(2, -5.5, 6.5, 3, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Lower wing
  ctx.fillStyle = "#a30327";
  ctx.beginPath();
  ctx.moveTo(-6, 4);
  ctx.lineTo(-13, 14);
  ctx.lineTo(4, 14);
  ctx.lineTo(9, 4);
  ctx.closePath();
  ctx.fill();

  // Spinning nose propeller
  const propH = 5 + Math.abs(Math.sin(propPhase)) * 13;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(30, 1 - propH);
  ctx.lineTo(30, 1 + propH);
  ctx.stroke();

  ctx.fillStyle = "#ffccd7";
  ctx.beginPath();
  ctx.arc(29, 1, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function AviatorArena() {
  const meta = useSyncedGameMeta("AVIATOR", {
    name: "Aviator Flight",
    minWager: 10,
    maxWager: 25000,
    rtp: 97.0,
    houseEdge: 3.0,
  });

  const engine = useCrashEngine({
    gameType: "AVIATOR",
    gameName: meta.name,
    minWager: meta.minWager,
    maxWager: meta.maxWager,
    houseEdge: meta.houseEdge,
    maxCap: Number(meta.config.maxMultiplierCap) || 500,
    countdownSec: Number(meta.config.countdownSec) || 5,
    isActive: meta.isActive,
    seedHistory: SEED_HISTORY,
  });

  const [showAllHistory, setShowAllHistory] = useState(false);
  const [feedTab, setFeedTab] = useState<"ALL" | "MY">("ALL");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flyAwayRef = useRef(0);

  const elapsedRef = useRef(0);
  const phaseRef = useRef(engine.phase);

  useEffect(() => {
    elapsedRef.current = engine.elapsedSec;
    phaseRef.current = engine.phase;
    if (engine.phase !== "CRASHED") {
      flyAwayRef.current = 0;
    }
  }, [engine.elapsedSec, engine.phase]);

  useEffect(() => {
    let rafId = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const rect = canvas.getBoundingClientRect();
          const w = Math.max(280, rect.width);
          const h = Math.max(210, rect.height);
          if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const phase = phaseRef.current;
          const elapsedSec = elapsedRef.current;

          // Base sky backdrop
          const bg = ctx.createRadialGradient(0, h, 20, w * 0.4, h * 0.4, Math.max(w, h));
          bg.addColorStop(0, "#1c1f29");
          bg.addColorStop(0.55, "#101116");
          bg.addColorStop(1, "#09090d");
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          // Rotating subtle radar sunburst rays
          const nowSec = performance.now() / 1000;
          const spin = phase === "RUNNING" ? nowSec * 0.14 : nowSec * 0.05;
          ctx.save();
          ctx.translate(0, h);
          const rayCount = 16;
          for (let i = 0; i < rayCount; i++) {
            if (i % 2 !== 0) continue;
            const a1 = spin + (i / rayCount) * Math.PI * 2;
            const a2 = a1 + Math.PI / rayCount;
            ctx.fillStyle = "rgba(255,255,255,0.025)";
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, Math.hypot(w, h) * 1.2, a1, a2);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();

          // Subtle radar axes
          const padL = 22;
          const padB = 22;
          const plotW = w - padL - 26;
          const plotH = h - padB - 28;
          ctx.strokeStyle = "rgba(255,255,255,0.12)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(padL, 12);
          ctx.lineTo(padL, h - padB);
          ctx.lineTo(w - 10, h - padB);
          ctx.stroke();

          // Axis moving dots
          const dotOffset = phase === "RUNNING" ? (nowSec * 36) % 28 : 0;
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          for (let x = padL + 28 - dotOffset; x < w - 14; x += 28) {
            ctx.beginPath();
            ctx.arc(x, h - padB + 8, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = "rgba(14,165,233,0.45)";
          for (let y = h - padB - 24 + (dotOffset % 24); y > 16; y -= 24) {
            ctx.beginPath();
            ctx.arc(padL - 8, y, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }

          if (phase === "RUNNING" || phase === "CRASHED") {
            const norm = Math.min(1, elapsedSec / 6.5);
            const bob = phase === "RUNNING" ? Math.sin(nowSec * 4.5) * 4 : 0;
            const curveEndX = padL + plotW * (0.1 + 0.78 * norm);
            const curveEndY = h - padB - plotH * (0.08 + 0.76 * Math.pow(norm, 0.85)) + bob;

            if (phase === "RUNNING") {
              const areaGrad = ctx.createLinearGradient(0, curveEndY, 0, h - padB);
              areaGrad.addColorStop(0, "rgba(229, 5, 57, 0.42)");
              areaGrad.addColorStop(1, "rgba(229, 5, 57, 0.03)");

              ctx.fillStyle = areaGrad;
              ctx.beginPath();
              ctx.moveTo(padL, h - padB);
              ctx.quadraticCurveTo(padL + (curveEndX - padL) * 0.56, h - padB - 6, curveEndX, curveEndY);
              ctx.lineTo(curveEndX, h - padB);
              ctx.closePath();
              ctx.fill();

              ctx.strokeStyle = "#e50539";
              ctx.lineWidth = 3.5;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(padL, h - padB);
              ctx.quadraticCurveTo(padL + (curveEndX - padL) * 0.56, h - padB - 6, curveEndX, curveEndY);
              ctx.stroke();

              const slopeAngle = -Math.atan2((h - padB - curveEndY) * 0.55, Math.max(40, curveEndX - padL));
              drawAircraft(ctx, curveEndX, curveEndY, Math.max(-0.5, slopeAngle), nowSec * 40);
            } else {
              flyAwayRef.current = Math.min(1.4, flyAwayRef.current + 0.045);
              const fx = curveEndX + flyAwayRef.current * (w * 0.85);
              const fy = curveEndY - flyAwayRef.current * (h * 0.65);
              drawAircraft(ctx, fx, fy, -0.35, nowSec * 55);
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const progressPct = Math.max(
    0,
    Math.min(100, (engine.countdown / Math.max(1, Number(meta.config.countdownSec) || 5)) * 100)
  );

  return (
    <GameArenaShell
      title="AVIATOR"
      subtitle={`RTP ${meta.rtp}% • Dual Bet Flight`}
      accentClass="text-[#ff3b5c] italic"
      bgClass="bg-[#0e0f14]"
      balance={meta.balance}
      currency={meta.currency}
      isActive={meta.isActive}
      lastHash={engine.roundHash}
      rulesLines={[
        "Place up to 2 independent bets before takeoff or queue them during flight.",
        "Watch the aircraft climb and the multiplier rise exponentially from 1.00x.",
        "Cash out before the plane flies away to lock in wager × current multiplier.",
        "Use Auto mode to set automatic bet placement and target auto-cashout.",
      ]}
    >
      {/* Multiplier History Strip */}
      <div className="relative">
        <div className="flex items-center gap-1.5 overflow-hidden bg-[#17181d] border border-white/10 rounded-xl px-2 py-1.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1">
            {engine.history.slice(0, 10).map((m, i) => (
              <span
                key={`${i}-${m}`}
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border tabular-nums shrink-0 ${multBadgeClass(
                  m
                )}`}
              >
                {m.toFixed(2)}x
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAllHistory((s) => !s)}
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
            aria-label="Toggle round history"
          >
            {showAllHistory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showAllHistory && (
          <div className="mt-1.5 p-2.5 rounded-xl bg-[#17181d] border border-white/15 flex flex-wrap gap-1.5">
            {engine.history.map((m, i) => (
              <span
                key={`all-${i}-${m}`}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tabular-nums ${multBadgeClass(
                  m
                )}`}
              >
                {m.toFixed(2)}x
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Canvas Flight Deck */}
      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#0b0c10] h-[230px] shadow-inner">
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Live Toast */}
        {engine.toast && (
          <div
            className={`absolute top-2.5 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold shadow-lg border whitespace-nowrap ${
              engine.toast.tone === "win"
                ? "bg-emerald-500/90 border-emerald-200/40 text-white"
                : "bg-rose-600/90 border-rose-200/40 text-white"
            }`}
          >
            {engine.toast.text}
          </div>
        )}

        {/* Center Multiplier / Countdown Overlay */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-center px-4">
          {engine.phase === "WAITING" && (
            <div className="space-y-2.5 w-full max-w-[210px]">
              <div className="w-12 h-12 mx-auto rounded-full border-2 border-[#e50539]/40 flex items-center justify-center bg-[#e50539]/10 animate-pulse">
                <span className="text-[#ff3b5c] text-lg font-black tabular-nums">
                  {Math.ceil(engine.countdown)}
                </span>
              </div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-white/85">
                Waiting for next round
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#e50539] to-[#ff6b81] transition-all duration-75"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {engine.phase === "RUNNING" && (
            <div className="text-5xl font-black tracking-tight tabular-nums text-white drop-shadow-[0_0_24px_rgba(229,5,57,0.55)]">
              {engine.multiplier.toFixed(2)}x
            </div>
          )}

          {engine.phase === "CRASHED" && (
            <div className="space-y-0.5 animate-popup-zoom">
              <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-rose-400">
                Flew Away!
              </div>
              <div className="text-5xl font-black tabular-nums text-[#e50539] drop-shadow-[0_0_18px_rgba(229,5,57,0.6)]">
                {(engine.crashPointDisplay ?? engine.multiplier).toFixed(2)}x
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dual Betting Panels */}
      <div className="space-y-2">
        <CrashBetPanel
          slot={engine.slots[0]}
          phase={engine.phase}
          multiplier={engine.multiplier}
          minWager={meta.minWager}
          maxWager={meta.maxWager}
          currency={meta.currency}
          accentStyle="aviator"
          onUpdate={(p) => engine.updateSlotConfig(0, p)}
          onBet={() => engine.placeOrQueueBet(0)}
          onCancel={() => engine.cancelBet(0)}
          onCashout={() => engine.cashoutSlot(0)}
        />
        <CrashBetPanel
          slot={engine.slots[1]}
          phase={engine.phase}
          multiplier={engine.multiplier}
          minWager={meta.minWager}
          maxWager={meta.maxWager}
          currency={meta.currency}
          accentStyle="aviator"
          onUpdate={(p) => engine.updateSlotConfig(1, p)}
          onBet={() => engine.placeOrQueueBet(1)}
          onCancel={() => engine.cancelBet(1)}
          onCashout={() => engine.cashoutSlot(1)}
        />
      </div>

      {/* Live Demo Feed / My Bets */}
      <div className="bg-[#17181d] border border-white/10 rounded-2xl p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-black/45 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setFeedTab("ALL")}
              className={`px-3 py-1 rounded-full ${
                feedTab === "ALL" ? "bg-[#2e3038] text-white" : "text-white/50"
              }`}
            >
              Demo Feed
            </button>
            <button
              type="button"
              onClick={() => setFeedTab("MY")}
              className={`px-3 py-1 rounded-full ${
                feedTab === "MY" ? "bg-[#2e3038] text-white" : "text-white/50"
              }`}
            >
              My Bets
            </button>
          </div>
          <span className="text-[10px] text-white/40 font-mono">
            {engine.roundHash ? `#${engine.roundHash.slice(0, 8)}` : "Ready"}
          </span>
        </div>

        {feedTab === "ALL" ? (
          <div className="space-y-1 text-[11px]">
            <div className="grid grid-cols-12 text-white/40 px-2 pb-1 text-[10px] uppercase font-semibold">
              <span className="col-span-4">Player</span>
              <span className="col-span-3 text-right">Bet</span>
              <span className="col-span-2 text-center">X</span>
              <span className="col-span-3 text-right">Win</span>
            </div>
            {engine.feed.map((row) => (
              <div
                key={row.id}
                className={`grid grid-cols-12 items-center px-2 py-1.5 rounded-lg tabular-nums ${
                  row.cashout ? "bg-emerald-500/12 border border-emerald-500/25" : "bg-white/[0.03]"
                }`}
              >
                <span className="col-span-4 text-white/80 font-medium truncate">{row.player}</span>
                <span className="col-span-3 text-right text-white/75">
                  {meta.currency}
                  {row.bet.toFixed(0)}
                </span>
                <span className="col-span-2 text-center font-bold text-purple-300">
                  {row.cashout ? `${row.cashout.toFixed(2)}x` : "—"}
                </span>
                <span className="col-span-3 text-right font-extrabold text-emerald-300">
                  {row.win ? `${meta.currency}${row.win.toFixed(0)}` : "—"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-1 text-[11px]">
            {engine.myBets.length === 0 ? (
              <div className="text-center py-4 text-white/45">No Aviator rounds recorded yet.</div>
            ) : (
              engine.myBets.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.04]"
                >
                  <div>
                    <div className="font-bold text-white/90">{b.choice}</div>
                    <div className="text-[10px] text-white/45">
                      Bet {meta.currency}
                      {b.wager.toFixed(2)} • #{b.roundNumber}
                    </div>
                  </div>
                  <div
                    className={`font-extrabold tabular-nums ${
                      b.isWin ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {b.isWin ? `+${meta.currency}${b.payout.toFixed(2)}` : `-${meta.currency}${b.wager.toFixed(2)}`}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </GameArenaShell>
  );
}
