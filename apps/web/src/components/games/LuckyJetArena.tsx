"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { GameArenaShell, useSyncedGameMeta } from "./GameArenaShell";
import { CrashBetPanel } from "./CrashBetPanel";
import { useCrashEngine } from "./useCrashEngine";

const SEED_HISTORY = [2.14, 1.25, 7.82, 1.09, 3.31, 14.5, 1.66, 2.48, 1.12, 4.95, 22.1, 1.54];

function pillStyle(m: number) {
  if (m >= 10) return "bg-amber-400/20 text-amber-200 border-amber-300/40";
  if (m >= 2) return "bg-violet-500/25 text-violet-200 border-violet-400/40";
  return "bg-indigo-500/20 text-indigo-200 border-indigo-400/35";
}

function drawJetPilot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  flamePhase: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  // Flame plume
  const flameLen = 18 + Math.abs(Math.sin(flamePhase * 1.7)) * 16;
  const fGrad = ctx.createLinearGradient(-16, 4, -16 - flameLen, 14);
  fGrad.addColorStop(0, "#fff7ae");
  fGrad.addColorStop(0.35, "#fbbf24");
  fGrad.addColorStop(0.7, "#a855f7");
  fGrad.addColorStop(1, "rgba(168,85,247,0)");
  ctx.fillStyle = fGrad;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(-14 - flameLen, 9 + Math.sin(flamePhase * 3) * 2.5);
  ctx.lineTo(-8, 12);
  ctx.closePath();
  ctx.fill();

  // Ambient aura
  const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 36);
  aura.addColorStop(0, "rgba(168,85,247,0.45)");
  aura.addColorStop(1, "rgba(168,85,247,0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 36, 0, Math.PI * 2);
  ctx.fill();

  // Jetpack cylinder
  ctx.fillStyle = "#5b21b6";
  ctx.strokeStyle = "#c4b5fd";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-14, -6, 10, 17, 4);
  ctx.fill();
  ctx.stroke();

  // Pilot body
  ctx.fillStyle = "#ede9fe";
  ctx.beginPath();
  ctx.roundRect(-4, -5, 13, 18, 5);
  ctx.fill();

  // Accent harness stripe
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(-3, 2, 11, 3.5);

  // Pilot helmet
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(6, -12, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Neon visor sunglasses
  ctx.fillStyle = "#4c1d95";
  ctx.beginPath();
  ctx.roundRect(4, -15.5, 10.5, 5.5, 2.5);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(6, -14.2, 6.5, 1.4);

  // Raised fist forward
  ctx.strokeStyle = "#ddd6fe";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(8, -1);
  ctx.lineTo(20, -6);
  ctx.stroke();
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(21, -6.5, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function LuckyJetArena() {
  const meta = useSyncedGameMeta("LUCKY_JET", {
    name: "Lucky Jet",
    minWager: 10,
    maxWager: 25000,
    rtp: 97.0,
    houseEdge: 3.0,
  });

  const engine = useCrashEngine({
    gameType: "LUCKY_JET",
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
  const zoomOffRef = useRef(0);

  const stars = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => ({
        x: ((i * 73) % 100) / 100,
        y: ((i * 41 + 17) % 100) / 100,
        r: 0.7 + (i % 3) * 0.65,
        speed: 0.4 + (i % 5) * 0.25,
        phase: i * 1.1,
      })),
    []
  );

  const elapsedRef = useRef(0);
  const phaseRef = useRef(engine.phase);

  useEffect(() => {
    elapsedRef.current = engine.elapsedSec;
    phaseRef.current = engine.phase;
    if (engine.phase !== "CRASHED") {
      zoomOffRef.current = 0;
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

          // Cosmic indigo-violet sky
          const sky = ctx.createLinearGradient(0, 0, w, h);
          sky.addColorStop(0, "#120a2c");
          sky.addColorStop(0.55, "#1f1048");
          sky.addColorStop(1, "#0b061d");
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, w, h);

          // Glowing nebula blobs
          const neb = ctx.createRadialGradient(w * 0.75, h * 0.25, 10, w * 0.75, h * 0.25, w * 0.5);
          neb.addColorStop(0, "rgba(139,92,246,0.28)");
          neb.addColorStop(1, "rgba(139,92,246,0)");
          ctx.fillStyle = neb;
          ctx.fillRect(0, 0, w, h);

          // Procedural twinkling stars
          const nowSec = performance.now() / 1000;
          const drift = phase === "RUNNING" ? nowSec * 14 : nowSec * 2;
          for (const st of stars) {
            const sx = ((st.x * w - drift * st.speed) % w + w) % w;
            const sy = ((st.y * h + drift * st.speed * 0.45) % h + h) % h;
            const alpha = 0.28 + 0.55 * Math.abs(Math.sin(nowSec * 1.4 + st.phase));
            ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
            ctx.fill();
          }

          const padL = 20;
          const padB = 22;
          const plotW = w - padL - 26;
          const plotH = h - padB - 28;

          if (phase === "RUNNING" || phase === "CRASHED") {
            const norm = Math.min(1, elapsedSec / 6.5);
            const bob = phase === "RUNNING" ? Math.sin(nowSec * 5) * 4.5 : 0;
            const endX = padL + plotW * (0.1 + 0.78 * norm);
            const endY = h - padB - plotH * (0.08 + 0.76 * Math.pow(norm, 0.85)) + bob;

            if (phase === "RUNNING") {
              const area = ctx.createLinearGradient(0, endY, 0, h - padB);
              area.addColorStop(0, "rgba(168, 85, 247, 0.4)");
              area.addColorStop(1, "rgba(124, 58, 237, 0.02)");
              ctx.fillStyle = area;
              ctx.beginPath();
              ctx.moveTo(padL, h - padB);
              ctx.quadraticCurveTo(padL + (endX - padL) * 0.55, h - padB - 8, endX, endY);
              ctx.lineTo(endX, h - padB);
              ctx.closePath();
              ctx.fill();

              const lineGrad = ctx.createLinearGradient(padL, h - padB, endX, endY);
              lineGrad.addColorStop(0, "#7c3aed");
              lineGrad.addColorStop(0.65, "#c084fc");
              lineGrad.addColorStop(1, "#fbbf24");
              ctx.strokeStyle = lineGrad;
              ctx.lineWidth = 3.5;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(padL, h - padB);
              ctx.quadraticCurveTo(padL + (endX - padL) * 0.55, h - padB - 8, endX, endY);
              ctx.stroke();

              for (let i = 1; i <= 5; i++) {
                const sx = endX - 18 - i * 8 + Math.sin(nowSec * 12 + i) * 3;
                const sy = endY + 8 + i * 3 + Math.cos(nowSec * 10 + i) * 3;
                ctx.fillStyle = `rgba(251, 191, 36, ${(0.7 - i * 0.12).toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(sx, sy, Math.max(1, 3.2 - i * 0.4), 0, Math.PI * 2);
                ctx.fill();
              }

              drawJetPilot(ctx, endX, endY, -0.18, nowSec * 16);
            } else {
              zoomOffRef.current = Math.min(1.4, zoomOffRef.current + 0.048);
              const fx = endX + zoomOffRef.current * (w * 0.85);
              const fy = endY - zoomOffRef.current * (h * 0.7);
              drawJetPilot(ctx, fx, fy, -0.45, nowSec * 24);
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [stars]);

  const progressPct = Math.max(
    0,
    Math.min(100, (engine.countdown / Math.max(1, Number(meta.config.countdownSec) || 5)) * 100)
  );

  return (
    <GameArenaShell
      title="LUCKY JET"
      subtitle={`RTP ${meta.rtp}% • Neon Jetpack Crash`}
      accentClass="text-[#c084fc]"
      bgClass="bg-[#100926]"
      balance={meta.balance}
      currency={meta.currency}
      isActive={meta.isActive}
      lastHash={engine.roundHash}
      rulesLines={[
        "Configure up to 2 jetpack bet panels before liftoff or queue for the next launch.",
        "Tap Cash Out before the jetpack blasts away to multiply your wager.",
        "Auto Bet and Auto Cashout can be configured independently per panel.",
        "Round outcomes are generated locally via CSPRNG using virtual demo credits.",
      ]}
    >
      {/* Multiplier History Bar */}
      <div>
        <div className="flex items-center gap-1.5 bg-[#1b1236] border border-violet-400/20 rounded-xl px-2 py-1.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1">
            {engine.history.slice(0, 10).map((m, i) => (
              <span
                key={`${i}-${m}`}
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border tabular-nums shrink-0 ${pillStyle(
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
            className="w-6 h-6 rounded-full bg-violet-500/25 hover:bg-violet-500/40 flex items-center justify-center shrink-0"
            aria-label="Toggle round history"
          >
            {showAllHistory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showAllHistory && (
          <div className="mt-1.5 p-2.5 rounded-xl bg-[#1b1236] border border-violet-400/25 flex flex-wrap gap-1.5">
            {engine.history.map((m, i) => (
              <span
                key={`lj-all-${i}-${m}`}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tabular-nums ${pillStyle(
                  m
                )}`}
              >
                {m.toFixed(2)}x
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Cosmic Canvas */}
      <div className="relative rounded-2xl overflow-hidden border border-violet-400/25 bg-[#0c0720] h-[230px] shadow-inner">
        <canvas ref={canvasRef} className="w-full h-full block" />

        {engine.toast && (
          <div
            className={`absolute top-2.5 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold shadow-lg border whitespace-nowrap ${
              engine.toast.tone === "win"
                ? "bg-amber-400 border-amber-200 text-black"
                : "bg-fuchsia-700/95 border-fuchsia-300/40 text-white"
            }`}
          >
            {engine.toast.text}
          </div>
        )}

        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-center px-4">
          {engine.phase === "WAITING" && (
            <div className="space-y-2.5 w-full max-w-[210px]">
              <div className="w-12 h-12 mx-auto rounded-full border-2 border-violet-400/50 bg-violet-600/20 flex items-center justify-center animate-pulse">
                <span className="text-amber-300 text-lg font-black tabular-nums">
                  {Math.ceil(engine.countdown)}
                </span>
              </div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-violet-200">
                Preparing Launch
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-amber-400 transition-all duration-75"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {engine.phase === "RUNNING" && (
            <div className="text-5xl font-black tracking-tight tabular-nums text-transparent bg-clip-text bg-gradient-to-b from-white via-violet-100 to-amber-300 drop-shadow-[0_0_24px_rgba(168,85,247,0.7)]">
              {engine.multiplier.toFixed(2)}x
            </div>
          )}

          {engine.phase === "CRASHED" && (
            <div className="space-y-0.5 animate-popup-zoom">
              <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-300">
                Blasted Off!
              </div>
              <div className="text-5xl font-black tabular-nums text-fuchsia-400 drop-shadow-[0_0_20px_rgba(217,70,239,0.65)]">
                {(engine.crashPointDisplay ?? engine.multiplier).toFixed(2)}x
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dual Bet Panels */}
      <div className="space-y-2">
        <CrashBetPanel
          slot={engine.slots[0]}
          phase={engine.phase}
          multiplier={engine.multiplier}
          minWager={meta.minWager}
          maxWager={meta.maxWager}
          currency={meta.currency}
          accentStyle="lucky-jet"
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
          accentStyle="lucky-jet"
          onUpdate={(p) => engine.updateSlotConfig(1, p)}
          onBet={() => engine.placeOrQueueBet(1)}
          onCancel={() => engine.cancelBet(1)}
          onCashout={() => engine.cashoutSlot(1)}
        />
      </div>

      {/* Live Demo Feed / My Bets */}
      <div className="bg-[#1b1236] border border-violet-400/20 rounded-2xl p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-black/45 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setFeedTab("ALL")}
              className={`px-3 py-1 rounded-full ${
                feedTab === "ALL" ? "bg-violet-600/45 text-white" : "text-white/50"
              }`}
            >
              Demo Feed
            </button>
            <button
              type="button"
              onClick={() => setFeedTab("MY")}
              className={`px-3 py-1 rounded-full ${
                feedTab === "MY" ? "bg-violet-600/45 text-white" : "text-white/50"
              }`}
            >
              My Bets
            </button>
          </div>
          <span className="text-[10px] text-violet-200/50 font-mono">
            {engine.roundHash ? `#${engine.roundHash.slice(0, 8)}` : "Ready"}
          </span>
        </div>

        {feedTab === "ALL" ? (
          <div className="space-y-1 text-[11px]">
            <div className="grid grid-cols-12 text-violet-200/45 px-2 pb-1 text-[10px] uppercase font-semibold">
              <span className="col-span-4">Pilot</span>
              <span className="col-span-3 text-right">Bet</span>
              <span className="col-span-2 text-center">X</span>
              <span className="col-span-3 text-right">Win</span>
            </div>
            {engine.feed.map((row) => (
              <div
                key={row.id}
                className={`grid grid-cols-12 items-center px-2 py-1.5 rounded-lg tabular-nums ${
                  row.cashout
                    ? "bg-violet-500/20 border border-violet-400/35"
                    : "bg-white/[0.03]"
                }`}
              >
                <span className="col-span-4 text-white/85 font-medium truncate">{row.player}</span>
                <span className="col-span-3 text-right text-white/75">
                  {meta.currency}
                  {row.bet.toFixed(0)}
                </span>
                <span className="col-span-2 text-center font-bold text-amber-300">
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
              <div className="text-center py-4 text-violet-200/45">No Lucky Jet rounds recorded yet.</div>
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
                      b.isWin ? "text-amber-300" : "text-rose-400"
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
