"use client";

import React, { useEffect, useId, useRef } from "react";
import { Check, X } from "lucide-react";

/** Gold ornate header logo styled to match BDG WinGo's top bar weight */
export function WinGoHeaderLogo() {
  return (
    <div className="flex flex-col items-center justify-center select-none leading-none">
      <div className="flex items-center gap-1 w-[132px]">
        <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#f0c419] to-[#d9ac4f]" />
        <span className="w-1.5 h-1.5 rotate-45 border border-[#f0c419] bg-[#fae59f]" />
        <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-[#f0c419] to-[#d9ac4f]" />
      </div>
      <span
        className="text-[19px] font-black tracking-[0.14em] py-[2px]"
        style={{
          background: "linear-gradient(180deg, #fff099 0%, #f0c419 52%, #c98e1b 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.45))",
        }}
      >
        ZAYRAN
      </span>
      <span className="h-[1.5px] w-[132px] bg-gradient-to-r from-transparent via-[#f0c419] to-transparent" />
    </div>
  );
}

/** Headset customer-service icon matching BDG header */
export function WinGoSupportIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="none" aria-hidden="true">
      <path
        d="M5 13V11.5C5 7.63 8.13 4.5 12 4.5C15.87 4.5 19 7.63 19 11.5V13"
        stroke="#F5F3F0"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="3.5" y="11.5" width="3.5" height="6" rx="1.75" stroke="#F5F3F0" strokeWidth="1.6" />
      <rect x="17" y="11.5" width="3.5" height="6" rx="1.75" stroke="#F5F3F0" strokeWidth="1.6" />
      <path
        d="M18.5 17.5C18.5 19.2 16.9 20.5 14.5 20.5H12.5"
        stroke="#F5F3F0"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="9.8" cy="14" r="0.9" fill="#F5F3F0" />
      <circle cx="14.2" cy="14" r="0.9" fill="#F5F3F0" />
      <path d="M10.2 16.5C10.8 17.1 13.2 17.1 13.8 16.5" stroke="#F5F3F0" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** Circular music-note audio toggle matching BDG voice-B3roEJIA / voice-off */
export function WinGoSoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9.2"
        stroke={on ? "#F5F3F0" : "#A8A5A1"}
        strokeWidth="1.5"
      />
      <path
        d="M13 7.3V14.4C13 15.6 11.9 16.5 10.6 16.5C9.3 16.5 8.3 15.6 8.3 14.5C8.3 13.4 9.3 12.6 10.6 12.6C11.1 12.6 11.6 12.7 12 13V7.3L16 8.3V10.4L13 9.7"
        fill={on ? "#F5F3F0" : "#A8A5A1"}
      />
      {!on && (
        <line
          x1="6"
          y1="18"
          x2="18"
          y2="6"
          stroke="#D23838"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

/** 3D glossy notched poker-chip ball matching BDG ball_0..ball_9 PNG style */
export function WinGoBall({
  num,
  size = 44,
  active = false,
}: {
  num: number;
  size?: number;
  active?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const isZero = num === 0;
  const isFive = num === 5;
  const isOdd = num % 2 === 1;

  const greenLight = "#75f0ac";
  const greenMid = "#1ab962";
  const greenDark = "#0d7c3f";
  const redLight = "#ff9ea3";
  const redMid = "#f23f3f";
  const redDark = "#ab1d24";
  const violetLight = "#e39eff";
  const violetMid = "#9b48db";
  const violetDark = "#6d22a6";

  const primaryMid = isZero || !isOdd ? redMid : greenMid;
  const primaryLight = isZero || !isOdd ? redLight : greenLight;
  const primaryDark = isZero || !isOdd ? redDark : greenDark;
  const textFill =
    isZero || isFive
      ? `url(#txtGrad-${uid})`
      : isOdd
      ? "#17B15E"
      : "#E63737";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`select-none transition-transform duration-150 ${
        active
          ? "scale-90 drop-shadow-[0_0_10px_rgba(250,229,159,0.95)]"
          : "drop-shadow-[0_2px_3px_rgba(0,0,0,0.38)]"
      }`}
      aria-label={`Ball ${num}`}
    >
      <defs>
        <clipPath id={`ballClip-${uid}`}>
          <circle cx="32" cy="32" r="29" />
        </clipPath>

        {/* Solid ball glossy outer ring */}
        <radialGradient id={`ring-${uid}`} cx="32%" cy="22%" r="78%">
          <stop offset="0%" stopColor={primaryLight} />
          <stop offset="48%" stopColor={primaryMid} />
          <stop offset="100%" stopColor={primaryDark} />
        </radialGradient>

        {/* Split diagonal ring for 0 (Red/Violet) and 5 (Green/Violet) */}
        <linearGradient id={`split-${uid}`} x1="15%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor={isZero ? redLight : greenLight} />
          <stop offset="44%" stopColor={isZero ? redMid : greenMid} />
          <stop offset="50%" stopColor={isZero ? redDark : greenDark} />
          <stop offset="50.5%" stopColor={violetMid} />
          <stop offset="82%" stopColor={violetLight} />
          <stop offset="100%" stopColor={violetDark} />
        </linearGradient>

        {/* Top-left bright pearl dome highlight */}
        <radialGradient id={`gloss-${uid}`} cx="36%" cy="18%" r="48%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.68)" />
          <stop offset="55%" stopColor="rgba(255,255,255,0.12)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>

        {/* Inner white ceramic disc */}
        <radialGradient id={`center-${uid}`} cx="40%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#f8f6f7" />
          <stop offset="100%" stopColor="#e2dfe4" />
        </radialGradient>

        {/* Subtle tint for inner disc of 0 and 5 */}
        <radialGradient id={`centerTint-${uid}`} cx="40%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="72%" stopColor={isZero ? "#fdeef6" : "#edfbf4"} />
          <stop offset="100%" stopColor={isZero ? "#e9d2ec" : "#d3ebe0"} />
        </radialGradient>

        <linearGradient id={`txtGrad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isZero ? "#f23f3f" : "#17B15E"} />
          <stop offset="48%" stopColor={isZero ? "#f23f3f" : "#17B15E"} />
          <stop offset="52%" stopColor="#9B48DB" />
          <stop offset="100%" stopColor="#8c32cf" />
        </linearGradient>
      </defs>

      {/* Main sphere clipped */}
      <g clipPath={`url(#ballClip-${uid})`}>
        <circle
          cx="32"
          cy="32"
          r="29.5"
          fill={isZero || isFive ? `url(#split-${uid})` : `url(#ring-${uid})`}
        />

        {/* 4 BDG-style curved white rim scallops at 12, 3, 6, 9 o'clock */}
        <ellipse cx="32" cy="3" rx="10" ry="6.2" fill="rgba(255,255,255,0.92)" />
        <ellipse cx="61" cy="32" rx="6.2" ry="10" fill="rgba(255,255,255,0.92)" />
        <ellipse cx="32" cy="61" rx="10" ry="6.2" fill="rgba(255,255,255,0.92)" />
        <ellipse cx="3" cy="32" rx="6.2" ry="10" fill="rgba(255,255,255,0.92)" />

        {/* Glossy outer hemisphere sheen */}
        <circle cx="32" cy="32" r="29" fill={`url(#gloss-${uid})`} />
      </g>

      {/* Soft recessed outer rim bevel */}
      <circle
        cx="32"
        cy="32"
        r="28.6"
        fill="none"
        stroke="rgba(255,255,255,0.38)"
        strokeWidth="0.9"
      />
      <circle
        cx="32"
        cy="32"
        r="29.1"
        fill="none"
        stroke="rgba(0,0,0,0.22)"
        strokeWidth="0.8"
      />

      {/* Inner recessed shadow ring */}
      <circle cx="32" cy="32" r="20.2" fill="rgba(0,0,0,0.14)" />
      {/* Inner ceramic white disc */}
      <circle
        cx="32"
        cy="32"
        r="19.1"
        fill={isZero || isFive ? `url(#centerTint-${uid})` : `url(#center-${uid})`}
      />
      <circle
        cx="32"
        cy="32"
        r="19"
        fill="none"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="0.8"
      />

      {/* Subtle upper crescent reflection */}
      <ellipse cx="29" cy="18.5" rx="10.5" ry="3.8" fill="rgba(255,255,255,0.6)" />

      {/* Center Numeral */}
      <text
        x="32"
        y="41.5"
        textAnchor="middle"
        fontSize="28"
        fontWeight="900"
        fontFamily="Roboto, Inter, Arial, sans-serif"
        fill={textFill}
      >
        {num}
      </text>
    </svg>
  );
}

/** Metallic 3D clock badge matching BDG time_a / time PNG icons */
export function WinGoClockIcon({ active }: { active: boolean }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg width="42" height="42" viewBox="0 0 48 48" className="mx-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)]">
      <defs>
        <linearGradient id={`clkRim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={active ? "#fff3be" : "#ffffff"} />
          <stop offset="50%" stopColor={active ? "#d9a23b" : "#d8dce3"} />
          <stop offset="100%" stopColor={active ? "#9b640b" : "#8f96a2"} />
        </linearGradient>
        <radialGradient id={`clkFace-${uid}`} cx="38%" cy="28%" r="74%">
          <stop offset="0%" stopColor={active ? "#ffe89e" : "#ffffff"} />
          <stop offset="60%" stopColor={active ? "#cf932a" : "#cfd5de"} />
          <stop offset="100%" stopColor={active ? "#8f5206" : "#8e949f"} />
        </radialGradient>
        <radialGradient id={`clkSheen-${uid}`} cx="35%" cy="18%" r="55%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="19.5" fill={`url(#clkRim-${uid})`} />
      <circle cx="24" cy="24" r="16" fill={`url(#clkFace-${uid})`} />
      <circle cx="24" cy="24" r="16" fill={`url(#clkSheen-${uid})`} />
      {/* 4 cardinal ticks */}
      <g stroke={active ? "#5e3302" : "#555b66"} strokeWidth="1.9" strokeLinecap="round">
        <line x1="24" y1="10" x2="24" y2="13.2" />
        <line x1="24" y1="34.8" x2="24" y2="38" />
        <line x1="10" y1="24" x2="13.2" y2="24" />
        <line x1="34.8" y1="24" x2="38" y2="24" />
      </g>
      {/* Hands */}
      <path
        d="M 24 13.5 L 24 24 L 30.2 28.2"
        fill="none"
        stroke={active ? "#5e3302" : "#4b5059"}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="2.2" fill={active ? "#5e3302" : "#4b5059"} />
    </svg>
  );
}

/** Fullscreen canvas fireworks animation replacing BDG's winTip Lottie */
function WinGoFireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#FFD75E", "#FF6B6B", "#FF9A8E", "#5BE295", "#C86EFF", "#FFFFFF", "#FFA82E"];
    type Particle = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      size: number;
      color: string;
    };
    const particles: Particle[] = [];

    const spawnBurst = (cx: number, cy: number, count = 34) => {
      const baseColor = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 1.6 + Math.random() * 4.4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          life: 0,
          maxLife: 46 + Math.random() * 34,
          size: 2 + Math.random() * 2.4,
          color: Math.random() > 0.35 ? baseColor : colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };

    const w = () => window.innerWidth;
    const h = () => window.innerHeight;

    // Initial double burst
    spawnBurst(w() * 0.3, h() * 0.26, 38);
    spawnBurst(w() * 0.72, h() * 0.24, 38);
    let lastSpawn = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      ctx.clearRect(0, 0, w(), h());

      if (now - lastSpawn > 760) {
        lastSpawn = now;
        spawnBurst(
          w() * (0.18 + Math.random() * 0.64),
          h() * (0.14 + Math.random() * 0.38),
          28
        );
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.065;
        p.vx *= 0.985;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-[1]"
      aria-hidden="true"
    />
  );
}

export interface WinLossPopupData {
  isWin: boolean;
  winNumber: number;
  winSize: "Big" | "Small";
  winColors: ("Green" | "Red" | "Violet")[];
  winAmount: number;
  wagerAmount: number;
  period: string;
  modeLabel: string;
}

/** Exact BDG Winning.vue popup card with fireworks, winged medal, and ticket receipt */
export function WinLossTicketModal({
  data,
  autoClose,
  onToggleAutoClose,
  onClose,
}: {
  data: WinLossPopupData;
  autoClose: boolean;
  onToggleAutoClose: () => void;
  onClose: () => void;
}) {
  const uid = useId().replace(/:/g, "");
  const isLose = !data.isWin;

  const colorText =
    data.winColors.length === 2
      ? `${data.winColors[0]} ${data.winColors[1]}`
      : data.winColors[0];

  const colorPillBg =
    data.winNumber === 0
      ? "linear-gradient(135deg, #f23f3f 50%, #9B48DB 50%)"
      : data.winNumber === 5
      ? "linear-gradient(135deg, #17B15E 50%, #9B48DB 50%)"
      : data.winColors[0] === "Green"
      ? "#17B15E"
      : "#D23838";

  const numberBallBg =
    data.winNumber === 0
      ? "linear-gradient(135deg, #f23f3f 50%, #9B48DB 50%)"
      : data.winNumber === 5
      ? "linear-gradient(135deg, #17B15E 50%, #9B48DB 50%)"
      : data.winColors[0] === "Green"
      ? "#17B15E"
      : "#D23838";

  // Match exact BDG Winning.vue colors:
  // Win -> vibrant coral-red card (#fd565c / #fb5b5b text on warm cream ticket)
  // Loss -> slate-blue silver card (#7190b4 / #929292 heading, #A8A5A1 Lose text)
  const headingColor = isLose ? "#7190b4" : "#ffffff";
  const subLabelColor = isLose ? "#7190b4" : "#fff7e8";
  const bonusColor = isLose ? "#A8A5A1" : "#fb5b5b";
  const periodTextColor = "#A8A5A1";

  return (
    <div
      id="winonemodal"
      className="fixed inset-0 z-50 bg-[#00000080] flex items-center justify-center p-4"
      onClick={onClose}
    >
      {data.isWin && <WinGoFireworksCanvas />}

      <div
        className="relative z-10 w-[308px] animate-wingo-fade-in-fwd select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Rotating golden sunburst behind win medallion */}
        {data.isWin && (
          <div
            className="pointer-events-none absolute left-1/2 -top-[42px] -translate-x-1/2 w-[180px] h-[180px] opacity-40 animate-wingo-glow-spin"
            aria-hidden="true"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg 15deg, #fff3a1 15deg 26deg, transparent 26deg 45deg, #ffd46b 45deg 56deg, transparent 56deg 75deg, #fff3a1 75deg 86deg, transparent 86deg 105deg, #ffd46b 105deg 116deg, transparent 116deg 135deg, #fff3a1 135deg 146deg, transparent 146deg 165deg, #ffd46b 165deg 176deg, transparent 176deg 195deg, #fff3a1 195deg 206deg, transparent 206deg 225deg, #ffd46b 225deg 236deg, transparent 236deg 255deg, #fff3a1 255deg 266deg, transparent 266deg 285deg, #ffd46b 285deg 296deg, transparent 296deg 315deg, #fff3a1 315deg 326deg, transparent 326deg 345deg, #ffd46b 345deg 356deg, transparent 356deg 360deg)",
              maskImage: "radial-gradient(circle, black 10%, transparent 68%)",
              WebkitMaskImage: "radial-gradient(circle, black 10%, transparent 68%)",
            }}
          />
        )}

        {/* Vector Card reproducing BDG missningBg (Win: coral-red & gold) / missningLBg (Loss: cool silver-blue) */}
        <svg
          viewBox="0 0 320 462"
          className="w-full h-auto block drop-shadow-[0_20px_42px_rgba(0,0,0,0.62)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`cardBg-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isLose ? "#d9e0f5" : "#ff7e6b"} />
              <stop offset="48%" stopColor={isLose ? "#c2cde8" : "#fc554d"} />
              <stop offset="100%" stopColor={isLose ? "#9fb0d8" : "#e33935"} />
            </linearGradient>

            <linearGradient id={`ribbon-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isLose ? "#eef1fc" : "#fff1b8"} />
              <stop offset="50%" stopColor={isLose ? "#aebbe0" : "#f6c453"} />
              <stop offset="100%" stopColor={isLose ? "#8395c4" : "#d98f22"} />
            </linearGradient>

            <linearGradient id={`ribbonFold-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isLose ? "#6e7fae" : "#b8451d"} />
              <stop offset="100%" stopColor={isLose ? "#93a3ce" : "#e06d34"} />
            </linearGradient>

            <linearGradient id={`wing-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor={isLose ? "#dce3f8" : "#ffe9a6"} />
              <stop offset="100%" stopColor={isLose ? "#9dadd6" : "#f0a938"} />
            </linearGradient>

            <linearGradient id={`medOuter-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isLose ? "#f0f3ff" : "#fff3be"} />
              <stop offset="50%" stopColor={isLose ? "#aab8df" : "#f5ba42"} />
              <stop offset="100%" stopColor={isLose ? "#798bbd" : "#c77416"} />
            </linearGradient>

            <radialGradient id={`medInner-${uid}`} cx="38%" cy="32%" r="72%">
              <stop offset="0%" stopColor={isLose ? "#b9c5e9" : "#ff8d63"} />
              <stop offset="100%" stopColor={isLose ? "#7b8dc0" : "#d9352b"} />
            </radialGradient>

            <linearGradient id={`paper-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isLose ? "#dfe4f2" : "#f7d4c8"} />
              <stop offset="15%" stopColor="#ffffff" />
              <stop offset="100%" stopColor={isLose ? "#f3f5fc" : "#fff5f1"} />
            </linearGradient>

            <filter id={`paperShadow-${uid}`} x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#000" floodOpacity="0.24" />
            </filter>
          </defs>

          {/* Main Rounded Ticket Body */}
          <rect x="14" y="64" width="292" height="394" rx="22" fill={`url(#cardBg-${uid})`} />
          <rect
            x="15.5"
            y="65.5"
            width="289"
            height="391"
            rx="20.5"
            fill="none"
            stroke={isLose ? "rgba(255,255,255,0.55)" : "rgba(255,232,175,0.58)"}
            strokeWidth="1.5"
          />

          {/* Ribbon Curls & Under-Folds */}
          <path
            d="M 14 80 Q 2 68 5 55 Q 14 51 42 65 L 46 86 Q 28 82 14 80 Z"
            fill={`url(#ribbon-${uid})`}
          />
          <path
            d="M 306 80 Q 318 68 315 55 Q 306 51 278 65 L 274 86 Q 292 82 306 80 Z"
            fill={`url(#ribbon-${uid})`}
          />
          <path d="M 14 80 Q 34 96 56 86 L 48 68 Z" fill={`url(#ribbonFold-${uid})`} />
          <path d="M 306 80 Q 286 96 264 86 L 272 68 Z" fill={`url(#ribbonFold-${uid})`} />

          {/* Main Curved Ribbon */}
          <path
            d="M 28 72 Q 95 28 160 28 Q 225 28 292 72 L 272 88 Q 212 63 160 63 Q 108 63 48 88 Z"
            fill={`url(#ribbon-${uid})`}
          />

          {/* Wings */}
          <g fill={`url(#wing-${uid})`}>
            <path d="M 118 46 Q 91 23 86 7 Q 103 18 118 32 Z" />
            <path d="M 116 53 Q 81 39 77 23 Q 97 29 116 42 Z" />
            <path d="M 117 61 Q 83 58 83 42 Q 100 46 118 52 Z" />
            <path d="M 122 69 Q 94 72 94 58 Q 106 60 124 63 Z" />
            <path d="M 202 46 Q 229 23 234 7 Q 217 18 202 32 Z" />
            <path d="M 204 53 Q 239 39 243 23 Q 223 29 204 42 Z" />
            <path d="M 203 61 Q 237 58 237 42 Q 220 46 202 52 Z" />
            <path d="M 198 69 Q 226 72 226 58 Q 214 60 196 63 Z" />
          </g>

          {/* Twinkling accent stars on Win */}
          {data.isWin && (
            <g fill="#fff5b8">
              <path d="M 52 118 L 54.5 125 L 61.5 127.5 L 54.5 130 L 52 137 L 49.5 130 L 42.5 127.5 L 49.5 125 Z" opacity="0.85" />
              <path d="M 268 112 L 270 117.5 L 275.5 119.5 L 270 121.5 L 268 127 L 266 121.5 L 260.5 119.5 L 266 117.5 Z" opacity="0.85" />
              <circle cx="80" cy="108" r="2.2" opacity="0.7" />
              <circle cx="242" cy="144" r="2" opacity="0.65" />
            </g>
          )}

          {/* Center Medallion */}
          <circle cx="160" cy="48" r="44" fill={`url(#medOuter-${uid})`} />
          <circle cx="160" cy="48" r="38.5" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2" />
          <circle cx="160" cy="48" r="33" fill={`url(#medInner-${uid})`} />
          <circle cx="160" cy="48" r="28" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.4" />

          {/* Rocket Emblem */}
          <g fill="#ffffff" transform="translate(160, 48)">
            <path d="M 0 -22 C 9 -14 12 -3 11 9 L -11 9 C -12 -3 -9 -14 0 -22 Z" />
            <path d="M -11 2 L -17 12 L -10 11 Z" />
            <path d="M 11 2 L 17 12 L 10 11 Z" />
            <path d="M -5 12 Q 0 23 0 23 Q 0 23 5 12 Z" fill={isLose ? "#e8ecff" : "#ffe680"} />
            <circle cx="0" cy="-4" r="5.5" fill={isLose ? "#7b8dc0" : "#e34234"} />
            <path d="M 1 -8 L -2 -3.5 L 0.5 -3.5 L -1 0.5 L 2.5 -4.5 L 0 -4.5 Z" fill="#fff5b8" />
          </g>

          {/* Ticket Slot Outer Bevel & Recess */}
          <rect
            x="33"
            y="246"
            width="254"
            height="26"
            rx="13"
            fill={isLose ? "#e8edf9" : "#ffe1a6"}
          />
          <rect
            x="40"
            y="252"
            width="240"
            height="14"
            rx="7"
            fill={isLose ? "#637294" : "#8f221d"}
          />

          {/* Protruding Ticket Receipt Paper */}
          <path
            d="M 52 260 L 268 260 Q 272 320 286 368 Q 160 361 34 368 Q 48 320 52 260 Z"
            fill={`url(#paper-${uid})`}
            filter={`url(#paperShadow-${uid})`}
          />
        </svg>

        {/* Positioned Text Overlay */}
        <div className="absolute inset-x-0 top-[104px] bottom-0 flex flex-col items-center pointer-events-none">
          {/* l1: Congratulations / Sorry */}
          <h3
            id="Congratulations"
            className="text-[22px] font-bold tracking-tight leading-[1.2] min-h-[34px] text-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]"
            style={{ color: headingColor }}
          >
            {isLose ? "Sorry" : "Congratulations"}
          </h3>

          {/* l2: Lottery results */}
          <div className="mt-2 flex flex-col items-center gap-1.5">
            <span className="text-[11px] font-semibold" style={{ color: subLabelColor }}>
              Lottery results
            </span>
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-white">
              <span
                id="txtWinColor"
                className="px-2.5 py-1 rounded-md shadow-sm leading-none"
                style={{ background: colorPillBg }}
              >
                {colorText}
              </span>
              <span
                id="txtWinNumber"
                className="w-6 h-6 rounded-full flex items-center justify-center shadow-sm leading-none font-extrabold"
                style={{ background: numberBallBg }}
              >
                {data.winNumber}
              </span>
              <span
                id="txtWinSize"
                className="px-2.5 py-1 rounded-md shadow-sm leading-none"
                style={{
                  background: data.winSize === "Big" ? "#DD9138" : "#5088D3",
                }}
              >
                {data.winSize}
              </span>
            </div>
          </div>

          {/* l3: Protruding Receipt (Bonus ₹xx.xx / Lose + Period) */}
          <div className="mt-[62px] w-[212px] text-center">
            {isLose ? (
              <div
                id="txtBonus"
                className="text-[24px] font-bold leading-[1.3] pb-1.5"
                style={{ color: "#8c95a6" }}
              >
                Lose
              </div>
            ) : (
              <>
                <div className="text-[13px] font-bold leading-tight" style={{ color: bonusColor }}>
                  Bonus
                </div>
                <div
                  id="txtBonus"
                  className="text-[22px] font-extrabold tabular-nums leading-tight mt-0.5"
                  style={{ color: bonusColor }}
                >
                  ₹{data.winAmount.toFixed(2)}
                </div>
              </>
            )}
            <div
              className="text-[11px] font-medium pt-1 leading-tight"
              style={{ color: periodTextColor }}
            >
              Period: WinGo {data.modeLabel}
              <p id="txtperiodcounterone" className="font-semibold tabular-nums mt-0.5">
                {data.period}
              </p>
            </div>
          </div>

          {/* l4: Auto close checkbox */}
          <button
            type="button"
            onClick={onToggleAutoClose}
            className="pointer-events-auto absolute left-7 bottom-7 flex items-center gap-2 text-[12px] font-medium text-white"
          >
            <span
              className={`w-[22px] h-[22px] rounded-full border border-white flex items-center justify-center transition ${
                autoClose ? "bg-[#d9ac4f]" : "bg-black/20"
              }`}
            >
              {autoClose && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
            </span>
            <span>3 seconds auto close</span>
          </button>
        </div>

        {/* Bottom Circular X Close Button */}
        <button
          id="close-btn"
          type="button"
          onClick={onClose}
          aria-label="Close popup"
          className="absolute left-1/2 -translate-x-1/2 -bottom-11 w-8 h-8 rounded-full border-2 border-white/85 bg-black/45 text-white flex items-center justify-center hover:bg-black/70 transition"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
