"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Building2, Shield, Sparkles, Coins, Minus, Plus } from "lucide-react";
import { GameArenaShell, useSyncedGameMeta } from "./GameArenaShell";
import { gameAudio } from "@/lib/game-audio";
import {
  creditGameBalance,
  debitGameWager,
  loadZayranStore,
  recordGameSettlement,
} from "@/lib/zayran-store";

interface TowerBlock {
  x: number;
  w: number;
  floor: number;
  color: string;
  trim: string;
  isPerfect: boolean;
  isBonusShield: boolean;
}

interface FallingDebris {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  color: string;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const PRESETS = [10, 50, 100, 500, 1000];
const BLOCK_H = 30;
const BASE_W = 112;
const PERFECT_TOLERANCE = 6;
const FLOOR_PALETTE = [
  { fill: "#334155", trim: "#f59e0b" },
  { fill: "#3b2f63", trim: "#38bdf8" },
  { fill: "#1e3a5f", trim: "#fbbf24" },
  { fill: "#4a2545", trim: "#f472b6" },
  { fill: "#1e463a", trim: "#34d399" },
];

function generateHashHex(): string {
  const bytes = new Uint8Array(12);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function calcTowerMultiplier(floors: number, perfectCount: number, rtpPct: number): number {
  if (floors <= 0) return 1;
  const rtp = Math.min(0.995, Math.max(0.8, rtpPct / 100));
  return Number(Math.min(1000, rtp * Math.pow(1.22, floors) * (1 + perfectCount * 0.08)).toFixed(2));
}

export function TowerRushArena() {
  const meta = useSyncedGameMeta("TOWER_RUSH", {
    name: "Tower Rush",
    minWager: 10,
    maxWager: 15000,
    rtp: 97.0,
    houseEdge: 3.0,
  });

  const maxFloors = Number(meta.config.maxFloors) || 25;
  const bonusChancePct = Number(meta.config.bonusFloorChancePct) || 18;

  const [wagerInput, setWagerInput] = useState("100");
  const [status, setStatus] = useState<"IDLE" | "PLAYING" | "WON" | "COLLAPSED">("IDLE");
  const [activeWager, setActiveWager] = useState(0);
  const [floorCount, setFloorCount] = useState(0);
  const [perfectCount, setPerfectCount] = useState(0);
  const [hasShield, setHasShield] = useState(false);
  const [roundHash, setRoundHash] = useState("");
  const [roundNumber, setRoundNumber] = useState("");
  const [toast, setToast] = useState<{ text: string; tone: "win" | "loss" | "info" } | null>(null);
  const [historyTick, setHistoryTick] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    blocks: TowerBlock[];
    debris: FallingDebris[];
    sparks: SparkParticle[];
    swingPhase: number;
    swingX: number;
    swingW: number;
    nextIsBonus: boolean;
    dropping: { x: number; y: number; w: number; vy: number; color: string; trim: string; isBonus: boolean } | null;
    camY: number;
    shake: number;
    status: "IDLE" | "PLAYING" | "WON" | "COLLAPSED";
    floorCount: number;
    perfectCount: number;
    hasShield: boolean;
    activeWager: number;
  }>({
    blocks: [{ x: 0, w: BASE_W, floor: 0, color: "#475569", trim: "#fbbf24", isPerfect: false, isBonusShield: false }],
    debris: [],
    sparks: [],
    swingPhase: 0,
    swingX: 0,
    swingW: BASE_W,
    nextIsBonus: false,
    dropping: null,
    camY: 0,
    shake: 0,
    status: "IDLE",
    floorCount: 0,
    perfectCount: 0,
    hasShield: false,
    activeWager: 0,
  });

  const multiplier = calcTowerMultiplier(floorCount, perfectCount, meta.rtp);
  const nextMult = calcTowerMultiplier(floorCount + 1, perfectCount, meta.rtp);
  const potentialWin = Number((activeWager * multiplier).toFixed(2));

  const showToast = useCallback((text: string, tone: "win" | "loss" | "info") => {
    setToast({ text, tone });
    setTimeout(() => setToast(null), 2200);
  }, []);

  const clampWager = (raw: string) => {
    const n = Number(raw);
    if (!Number.isFinite(n)) return meta.minWager;
    return Number(Math.max(meta.minWager, Math.min(meta.maxWager, n)).toFixed(2));
  };

  const spawnSparks = (cx: number, cy: number, color: string, count: number) => {
    const list = stateRef.current.sparks;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 1.6 + Math.random() * 3.4;
      list.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 1.5,
        life: 1,
        color,
      });
    }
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

    const hash = generateHashHex();
    const rNum = String(Date.now()).slice(-11);
    setWagerInput(String(wager));
    setActiveWager(wager);
    setFloorCount(0);
    setPerfectCount(0);
    setHasShield(false);
    setRoundHash(hash);
    setRoundNumber(rNum);
    setStatus("PLAYING");

    stateRef.current = {
      blocks: [{ x: 0, w: BASE_W, floor: 0, color: "#475569", trim: "#fbbf24", isPerfect: false, isBonusShield: false }],
      debris: [],
      sparks: [],
      swingPhase: 0,
      swingX: 0,
      swingW: BASE_W,
      nextIsBonus: false,
      dropping: null,
      camY: 0,
      shake: 0,
      status: "PLAYING",
      floorCount: 0,
      perfectCount: 0,
      hasShield: false,
      activeWager: wager,
    };
    gameAudio.click();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.isActive, meta.minWager, meta.maxWager, wagerInput]);

  const cashOut = useCallback(
    (savedByShield = false) => {
      const s = stateRef.current;
      if (s.status !== "PLAYING" || s.floorCount <= 0) return;
      const mult = calcTowerMultiplier(s.floorCount, s.perfectCount, meta.rtp);
      const payout = Number((s.activeWager * mult).toFixed(2));
      creditGameBalance(payout);
      recordGameSettlement({
        gameType: "TOWER_RUSH",
        gameName: meta.name,
        wager: s.activeWager,
        payout,
        multiplier: mult,
        choice: savedByShield
          ? `Shield Saved @ Floor ${s.floorCount} (${s.perfectCount}★)`
          : `Stacked ${s.floorCount} floors (${s.perfectCount}★)`,
        outcomeHash: roundHash,
        roundNumber,
      });
      s.status = "WON";
      setStatus("WON");
      setHistoryTick((t) => t + 1);
      gameAudio.cashout();
      showToast(
        savedByShield
          ? `Shield Saved! +${meta.currency}${payout.toFixed(2)}`
          : `Cashed Out @ ${mult.toFixed(2)}x (+${meta.currency}${payout.toFixed(2)})`,
        "win"
      );
    },
    [meta.currency, meta.name, meta.rtp, roundHash, roundNumber, showToast]
  );

  const dropBlock = useCallback(() => {
    const s = stateRef.current;
    if (s.status !== "PLAYING" || s.dropping) return;
    const pal = FLOOR_PALETTE[s.floorCount % FLOOR_PALETTE.length];
    const topBlockY = s.blocks.length * BLOCK_H;
    s.dropping = {
      x: s.swingX,
      y: topBlockY + 125,
      w: s.swingW,
      vy: 0,
      color: s.nextIsBonus ? "#1d4ed8" : pal.fill,
      trim: s.nextIsBonus ? "#fde047" : pal.trim,
      isBonus: s.nextIsBonus,
    };
    gameAudio.drop();
  }, []);

  // Keyboard support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (status === "PLAYING" && e.key === " ") {
        e.preventDefault();
        dropBlock();
      } else if (status === "PLAYING" && (e.key === "c" || e.key === "C")) {
        cashOut(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cashOut, dropBlock, status]);

  // Main Canvas Animation Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const skyline = Array.from({ length: 14 }, (_, i) => ({
      x: (i / 14) * 1.05 - 0.02,
      w: 0.055 + (i % 3) * 0.025,
      h: 0.16 + ((i * 37) % 28) / 100,
    }));

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const rect = canvas.getBoundingClientRect();
          const w = Math.max(280, rect.width);
          const h = Math.max(260, rect.height);
          if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const s = stateRef.current;
          const speed = 1.9 + Math.min(2.6, s.floorCount * 0.14);
          if (s.status === "PLAYING" && !s.dropping) {
            s.swingPhase += dt * speed;
            s.swingX = Math.sin(s.swingPhase) * 92;
          }

          // Update camera smoothly upward
          const targetCam = Math.max(0, (s.blocks.length - 3) * BLOCK_H);
          s.camY += (targetCam - s.camY) * Math.min(1, dt * 6);
          if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 18);

          // Step dropping physics
          if (s.dropping) {
            s.dropping.vy += 1550 * dt;
            s.dropping.y -= s.dropping.vy * dt;
            const targetY = s.blocks.length * BLOCK_H;

            if (s.dropping.y <= targetY) {
              const prev = s.blocks[s.blocks.length - 1];
              const d = s.dropping;
              s.dropping = null;

              const leftEdge = Math.max(prev.x - prev.w / 2, d.x - d.w / 2);
              const rightEdge = Math.min(prev.x + prev.w / 2, d.x + d.w / 2);
              const overlap = rightEdge - leftEdge;
              const delta = d.x - prev.x;

              if (overlap <= 8) {
                // Missed the tower!
                s.debris.push({
                  x: d.x,
                  y: targetY,
                  w: d.w,
                  h: BLOCK_H,
                  vx: delta >= 0 ? 75 : -75,
                  vy: 90,
                  rot: 0,
                  vrot: delta >= 0 ? 4.5 : -4.5,
                  color: d.color,
                });
                s.shake = 7;

                if (s.hasShield && s.floorCount > 0) {
                  s.hasShield = false;
                  setHasShield(false);
                  cashOut(true);
                } else {
                  s.status = "COLLAPSED";
                  setStatus("COLLAPSED");
                  recordGameSettlement({
                    gameType: "TOWER_RUSH",
                    gameName: meta.name,
                    wager: s.activeWager,
                    payout: 0,
                    multiplier: 0,
                    choice: `Collapsed attempting floor ${s.floorCount + 1}`,
                    outcomeHash: roundHash,
                    roundNumber,
                  });
                  setHistoryTick((t) => t + 1);
                  gameAudio.crash();
                  showToast("Tower tumbled!", "loss");
                }
              } else {
                const isPerfect = Math.abs(delta) <= PERFECT_TOLERANCE;
                const nextFloor = s.floorCount + 1;
                const placedW = isPerfect ? prev.w : overlap;
                const placedX = isPerfect ? prev.x : (leftEdge + rightEdge) / 2;

                // Spawn trimmed overhang debris if partial
                if (!isPerfect) {
                  const trimW = d.w - overlap;
                  const trimX = delta > 0 ? rightEdge + trimW / 2 : leftEdge - trimW / 2;
                  s.debris.push({
                    x: trimX,
                    y: targetY,
                    w: trimW,
                    h: BLOCK_H,
                    vx: delta > 0 ? 60 : -60,
                    vy: 50,
                    rot: 0,
                    vrot: delta > 0 ? 5 : -5,
                    color: d.color,
                  });
                }

                s.blocks.push({
                  x: placedX,
                  w: placedW,
                  floor: nextFloor,
                  color: d.color,
                  trim: d.trim,
                  isPerfect,
                  isBonusShield: d.isBonus,
                });
                s.floorCount = nextFloor;
                setFloorCount(nextFloor);

                if (isPerfect) {
                  s.perfectCount += 1;
                  setPerfectCount(s.perfectCount);
                  spawnSparks(placedX, targetY + BLOCK_H / 2, "#fde047", 14);
                  gameAudio.stack(true);
                  showToast(`PERFECT! Streak ★${s.perfectCount}`, "info");
                } else {
                  gameAudio.stack(false);
                }

                if (d.isBonus) {
                  s.hasShield = true;
                  setHasShield(true);
                  spawnSparks(placedX, targetY + BLOCK_H / 2, "#38bdf8", 16);
                  gameAudio.shield();
                  showToast("Safety Shield Activated!", "info");
                }

                s.swingW = placedW;
                s.nextIsBonus =
                  !s.hasShield && nextFloor >= 2 && Math.random() * 100 < bonusChancePct;

                if (nextFloor >= maxFloors) {
                  cashOut(false);
                }
              }
            }
          }

          // Update falling debris
          s.debris = s.debris
            .map((db) => ({
              ...db,
              x: db.x + db.vx * dt,
              y: db.y + db.vy * dt,
              vy: db.vy - 920 * dt,
              rot: db.rot + db.vrot * dt,
            }))
            .filter((db) => db.y > s.camY - 120);

          // Update sparkles
          s.sparks = s.sparks
            .map((sp) => ({
              ...sp,
              x: sp.x + sp.vx,
              y: sp.y - sp.vy,
              life: sp.life - dt * 1.9,
            }))
            .filter((sp) => sp.life > 0);

          // --- DRAW ---
          const cx = w / 2 + (s.shake > 0 ? Math.sin(now * 0.08) * s.shake : 0);
          const groundY = h - 38 + s.camY;

          // Sky twilight gradient
          const sky = ctx.createLinearGradient(0, 0, 0, h);
          sky.addColorStop(0, "#0b1126");
          sky.addColorStop(0.58, "#1b264e");
          sky.addColorStop(1, "#3d2855");
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, w, h);

          // Moon
          ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
          ctx.beginPath();
          ctx.arc(w * 0.82, 46, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0e1630";
          ctx.beginPath();
          ctx.arc(w * 0.82 - 6, 42, 16, 0, Math.PI * 2);
          ctx.fill();

          // Distant skyline silhouette (parallax slower than camera)
          const cityBaseY = h - 14 + s.camY * 0.12;
          ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
          for (const b of skyline) {
            const bh = b.h * h;
            ctx.fillRect(b.x * w, cityBaseY - bh, b.w * w, bh + 80);
          }

          // Ground pedestal
          ctx.fillStyle = "#1f2937";
          ctx.fillRect(0, groundY, w, 120);
          ctx.fillStyle = "#fbbf24";
          ctx.fillRect(cx - BASE_W * 0.72, groundY - 4, BASE_W * 1.44, 4);

          const drawFloorRect = (
            bx: number,
            bottomWorldY: number,
            bw: number,
            fill: string,
            trim: string,
            isBonus: boolean
          ) => {
            const sx = cx + bx - bw / 2;
            const sy = groundY - bottomWorldY - BLOCK_H;
            ctx.fillStyle = fill;
            ctx.fillRect(sx, sy, bw, BLOCK_H);
            ctx.fillStyle = trim;
            ctx.fillRect(sx, sy, bw, 4);
            ctx.strokeStyle = isBonus ? "#7dd3fc" : "rgba(255,255,255,0.18)";
            ctx.lineWidth = isBonus ? 2 : 1;
            ctx.strokeRect(sx + 0.5, sy + 0.5, bw - 1, BLOCK_H - 1);

            // Windows
            const winCount = Math.max(1, Math.floor((bw - 14) / 16));
            const spacing = bw / (winCount + 1);
            ctx.fillStyle = isBonus ? "#e0f2fe" : "rgba(254, 240, 138, 0.78)";
            for (let i = 1; i <= winCount; i++) {
              ctx.fillRect(sx + i * spacing - 4, sy + 11, 8, 10);
            }
          };

          // Draw stacked blocks
          for (const blk of s.blocks) {
            drawFloorRect(blk.x, blk.floor * BLOCK_H, blk.w, blk.color, blk.trim, blk.isBonusShield);
          }

          // Shield aura outline
          if (s.hasShield && s.blocks.length > 0) {
            const top = s.blocks[s.blocks.length - 1];
            const sy = groundY - top.floor * BLOCK_H - BLOCK_H;
            ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
            ctx.lineWidth = 3;
            ctx.strokeRect(cx + top.x - top.w / 2 - 4, sy - 4, top.w + 8, BLOCK_H + 8);
          }

          // Draw swinging crane + active block
          if (s.status === "PLAYING" && !s.dropping) {
            const craneTopY = 0;
            const blockBottomY = s.blocks.length * BLOCK_H + 125;
            const blockTopScreenY = groundY - blockBottomY - BLOCK_H;
            const pal = FLOOR_PALETTE[s.floorCount % FLOOR_PALETTE.length];

            // Cable
            ctx.strokeStyle = "rgba(251,191,36,0.75)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx, craneTopY);
            ctx.lineTo(cx + s.swingX, blockTopScreenY);
            ctx.stroke();

            // Crane hook
            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.arc(cx + s.swingX, blockTopScreenY, 4, 0, Math.PI * 2);
            ctx.fill();

            drawFloorRect(
              s.swingX,
              blockBottomY,
              s.swingW,
              s.nextIsBonus ? "#1d4ed8" : pal.fill,
              s.nextIsBonus ? "#fde047" : pal.trim,
              s.nextIsBonus
            );
          }

          // Draw dropping block
          if (s.dropping) {
            drawFloorRect(
              s.dropping.x,
              s.dropping.y,
              s.dropping.w,
              s.dropping.color,
              s.dropping.trim,
              s.dropping.isBonus
            );
          }

          // Draw falling debris
          for (const db of s.debris) {
            ctx.save();
            ctx.translate(cx + db.x, groundY - db.y - db.h / 2);
            ctx.rotate(db.rot);
            ctx.fillStyle = db.color;
            ctx.fillRect(-db.w / 2, -db.h / 2, db.w, db.h);
            ctx.restore();
          }

          // Draw sparkles
          for (const sp of s.sparks) {
            ctx.globalAlpha = Math.max(0, sp.life);
            ctx.fillStyle = sp.color;
            ctx.beginPath();
            ctx.arc(cx + sp.x, groundY - sp.y, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [bonusChancePct, cashOut, maxFloors, meta.name, roundHash, roundNumber, showToast]);

  const myBets = useMemo(() => {
    if (!mounted) return [];
    try {
      void historyTick;
      return loadZayranStore().gameHistory.filter((h) => h.gameType === "TOWER_RUSH").slice(0, 10);
    } catch {
      return [];
    }
  }, [historyTick, mounted]);

  return (
    <GameArenaShell
      title="TOWER RUSH"
      subtitle={`Stack & Cash Out • RTP ${meta.rtp}%`}
      accentClass="text-[#38bdf8]"
      bgClass="bg-[#0e1428]"
      balance={meta.balance}
      currency={meta.currency}
      isActive={meta.isActive}
      lastHash={roundHash}
      rulesLines={[
        "Start a round, then tap the tower canvas (or Drop / Space) as the crane swings.",
        "Align each floor tightly over the previous one to keep the tower wide and stable.",
        "Perfect alignment grants a ★ streak bonus (+8% multiplier boost per perfect drop).",
        "Blue-gold Bonus Floors activate a Safety Shield that saves your current payout on a miss.",
      ]}
    >
      {/* Metrics Strip */}
      <div className="grid grid-cols-4 gap-1.5">
        <div className="rounded-xl bg-[#182140] border border-white/10 p-2 text-center">
          <div className="text-[9px] text-white/50 font-semibold">Floors</div>
          <div className="text-xs font-black tabular-nums">
            {floorCount}/{maxFloors}
          </div>
        </div>
        <div className="rounded-xl bg-[#182140] border border-white/10 p-2 text-center">
          <div className="text-[9px] text-white/50 font-semibold">Perfect</div>
          <div className="text-xs font-black tabular-nums text-amber-300 flex items-center justify-center gap-0.5">
            <Sparkles className="w-3 h-3" /> {perfectCount}
          </div>
        </div>
        <div className="rounded-xl bg-[#182140] border border-white/10 p-2 text-center">
          <div className="text-[9px] text-white/50 font-semibold">Current</div>
          <div className="text-xs font-black tabular-nums text-sky-300">
            {multiplier.toFixed(2)}x
          </div>
        </div>
        <div className="rounded-xl bg-[#182140] border border-white/10 p-2 text-center">
          <div className="text-[9px] text-white/50 font-semibold">Shield</div>
          <div
            className={`text-xs font-black flex items-center justify-center gap-0.5 ${
              hasShield ? "text-cyan-300" : "text-white/30"
            }`}
          >
            <Shield className="w-3 h-3" /> {hasShield ? "ON" : "OFF"}
          </div>
        </div>
      </div>

      {/* Interactive Tower Canvas */}
      <div
        onClick={status === "PLAYING" ? dropBlock : undefined}
        className={`relative rounded-2xl overflow-hidden border border-sky-400/25 h-[300px] shadow-inner ${
          status === "PLAYING" ? "cursor-pointer select-none" : ""
        }`}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />

        {toast && (
          <div
            className={`absolute top-2.5 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-full text-[11px] font-extrabold shadow-lg whitespace-nowrap ${
              toast.tone === "win"
                ? "bg-emerald-500 text-white"
                : toast.tone === "info"
                ? "bg-sky-400 text-slate-950"
                : "bg-rose-600 text-white"
            }`}
          >
            {toast.text}
          </div>
        )}

        {status === "IDLE" && (
          <div className="absolute inset-0 bg-black/35 flex flex-col items-center justify-center pointer-events-none">
            <Building2 className="w-10 h-10 text-amber-300 mb-1.5 drop-shadow" />
            <div className="text-sm font-black tracking-wide text-white">Tap Build to Launch Crane</div>
            <div className="text-[11px] text-white/70">Next floor pays {nextMult.toFixed(2)}x</div>
          </div>
        )}

        {status === "PLAYING" && (
          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/50 border border-white/15 text-[10px] font-bold text-white/85 pointer-events-none">
            Tap anywhere to drop
          </div>
        )}
      </div>

      {/* Bet & Action Controls */}
      <div className="rounded-2xl bg-[#182140] border border-white/10 p-3 space-y-2.5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-white/55">
            <span className="font-semibold">Wager Amount</span>
            <span>
              {meta.currency}
              {meta.minWager}–{meta.maxWager.toLocaleString("en-IN")}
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

        {status === "PLAYING" ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={floorCount <= 0}
              onClick={() => cashOut(false)}
              className="py-3 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-black font-black flex flex-col items-center justify-center disabled:opacity-40"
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
              onClick={dropBlock}
              className="py-3 rounded-xl bg-gradient-to-b from-sky-400 to-blue-600 text-white font-black flex flex-col items-center justify-center shadow-[0_4px_16px_rgba(56,189,248,0.4)] active:scale-[0.98] transition"
            >
              <span className="text-[10px] uppercase tracking-wider">Drop Floor</span>
              <span className="text-base tabular-nums">{nextMult.toFixed(2)}x</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={startGame}
            className="w-full py-3.5 rounded-xl bg-gradient-to-b from-sky-400 to-blue-600 hover:brightness-110 active:scale-[0.98] transition text-white font-black text-base uppercase tracking-wider shadow-[0_4px_18px_rgba(56,189,248,0.4)]"
          >
            {status === "IDLE" ? "Build Tower" : "Build Again"}
          </button>
        )}
      </div>

      {/* Recent Runs */}
      <div className="bg-[#182140] border border-white/10 rounded-2xl p-2.5 space-y-1.5">
        <div className="text-xs font-bold text-white/85 px-1">Recent Builds</div>
        {myBets.length === 0 ? (
          <div className="text-[11px] text-white/40 text-center py-3">No Tower Rush builds yet.</div>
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
