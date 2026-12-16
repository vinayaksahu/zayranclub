"use client";

import React, { useId } from "react";
import { Check, X } from "lucide-react";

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

  const greenOuter = "#2bb86d";
  const greenDark = "#128447";
  const redOuter = "#fb5057";
  const redDark = "#cb242b";
  const violetOuter = "#c158ff";
  const violetDark = "#8a2be2";

  const primaryColor = isZero || !isOdd ? redOuter : greenOuter;
  const primaryDark = isZero || !isOdd ? redDark : greenDark;
  const textColor =
    isZero || isFive
      ? `url(#txtGrad-${uid})`
      : isOdd
      ? "#1ca75d"
      : "#ef3a42";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`select-none transition-transform duration-150 ${
        active ? "scale-90 drop-shadow-[0_0_8px_rgba(217,172,79,0.9)]" : ""
      }`}
      aria-label={`Ball ${num}`}
    >
      <defs>
        <radialGradient id={`ring-${uid}`} cx="35%" cy="28%" r="75%">
          <stop offset="0%" stopColor={isZero || !isOdd ? "#ff8b90" : "#6ce8a3"} />
          <stop offset="55%" stopColor={primaryColor} />
          <stop offset="100%" stopColor={primaryDark} />
        </radialGradient>
        <linearGradient id={`split-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isZero ? "#ff777d" : "#5be295"} />
          <stop offset="49%" stopColor={isZero ? redOuter : greenOuter} />
          <stop offset="51%" stopColor={violetOuter} />
          <stop offset="100%" stopColor={violetDark} />
        </linearGradient>
        <radialGradient id={`center-${uid}`} cx="40%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="72%" stopColor="#f5f7fb" />
          <stop offset="100%" stopColor="#d9dee9" />
        </radialGradient>
        <linearGradient id={`txtGrad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isZero ? "#fd565c" : "#2bb86d"} />
          <stop offset="50%" stopColor={isZero ? "#fd565c" : "#2bb86d"} />
          <stop offset="55%" stopColor="#b659fe" />
          <stop offset="100%" stopColor="#9c3ef5" />
        </linearGradient>
        <filter id={`drop-${uid}`} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* Outer glossy poker-chip sphere */}
      <circle
        cx="32"
        cy="32"
        r="29.5"
        fill={isZero || isFive ? `url(#split-${uid})` : `url(#ring-${uid})`}
        filter={`url(#drop-${uid})`}
      />

      {/* Outer subtle dark rim */}
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="none"
        stroke="rgba(0,0,0,0.22)"
        strokeWidth="1"
      />

      {/* 4 White Poker-Chip Rim Dashes (12, 3, 6, 9 o'clock) */}
      <g stroke="rgba(255,255,255,0.92)" strokeWidth="4.2" strokeLinecap="round" fill="none">
        <path d="M 24 7.5 A 25.5 25.5 0 0 1 40 7.5" />
        <path d="M 56.5 24 A 25.5 25.5 0 0 1 56.5 40" />
        <path d="M 40 56.5 A 25.5 25.5 0 0 1 24 56.5" />
        <path d="M 7.5 40 A 25.5 25.5 0 0 1 7.5 24" />
      </g>

      {/* Inner glossy white recessed ring & center */}
      <circle cx="32" cy="32" r="20.5" fill="rgba(0,0,0,0.12)" />
      <circle cx="32" cy="32" r="19" fill={`url(#center-${uid})`} />

      {/* Top specular highlight arc */}
      <ellipse cx="28" cy="18" rx="12" ry="5" fill="rgba(255,255,255,0.45)" />

      {/* Number */}
      <text
        x="32"
        y="40.5"
        textAnchor="middle"
        fontSize="26"
        fontWeight="900"
        fontFamily="Roboto, Inter, Arial, sans-serif"
        fill={textColor}
      >
        {num}
      </text>
    </svg>
  );
}

export function WinGoClockIcon({ active }: { active: boolean }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg width="42" height="42" viewBox="0 0 48 48" className="mx-auto">
      <defs>
        <linearGradient id={`clkRim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={active ? "#f6d77c" : "#f1f3f6"} />
          <stop offset="100%" stopColor={active ? "#b47c22" : "#aeb4be"} />
        </linearGradient>
        <radialGradient id={`clkFace-${uid}`} cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor={active ? "#fff0be" : "#ffffff"} />
          <stop offset="65%" stopColor={active ? "#e4b252" : "#dfe3ea"} />
          <stop offset="100%" stopColor={active ? "#be8527" : "#b9bfc9"} />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill={`url(#clkRim-${uid})`} />
      <circle cx="24" cy="24" r="16.5" fill={`url(#clkFace-${uid})`} />
      <circle
        cx="24"
        cy="24"
        r="16.5"
        fill="none"
        stroke={active ? "rgba(143,82,6,0.28)" : "rgba(64,64,64,0.2)"}
        strokeWidth="1"
      />
      {/* 4 cardinal ticks */}
      <g stroke={active ? "#8f5206" : "#6c727d"} strokeWidth="1.8" strokeLinecap="round">
        <line x1="24" y1="10" x2="24" y2="13" />
        <line x1="24" y1="35" x2="24" y2="38" />
        <line x1="10" y1="24" x2="13" y2="24" />
        <line x1="35" y1="24" x2="38" y2="24" />
      </g>
      {/* Hands */}
      <path
        d="M 24 14 L 24 24 L 30 28"
        fill="none"
        stroke={active ? "#8f5206" : "#5f6570"}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="2.3" fill={active ? "#8f5206" : "#5f6570"} />
    </svg>
  );
}

export interface WinLossPopupData {
  isWin: boolean;
  winNumber: number;
  winSize: "Big" | "Small";
  winColors: ("Green" | "Red" | "Violet")[];
  netAmount: number;
  period: string;
  modeLabel: string;
}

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
      ? `${data.winColors[1]}, ${data.winColors[0]}`
      : data.winColors[0];

  const colorPillBg =
    data.winNumber === 0
      ? "linear-gradient(135deg, #fd565c 50%, #b659fe 50%)"
      : data.winNumber === 5
      ? "linear-gradient(135deg, #40ad72 50%, #b659fe 50%)"
      : data.winColors[0] === "Green"
      ? "#40ad72"
      : "#fd565c";

  const headingColor = isLose ? "#4c577d" : "#8f5206";
  const ticketTextColor = isLose ? "#5c647b" : "#bf5d2b";
  const footerTextColor = isLose ? "#4c577d" : "#8f5206";

  return (
    <div
      id="winonemodal"
      className="fixed inset-0 z-50 bg-[#000000b3] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-[306px] animate-popup-zoom select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Full Vector Ticket + Winged Rocket + Ribbon Artwork matching missningBg / missningLBg */}
        <svg
          viewBox="0 0 320 460"
          className="w-full h-auto block drop-shadow-[0_18px_40px_rgba(0,0,0,0.6)]"
          aria-hidden="true"
        >
          <defs>
            {/* Card Body Gradients */}
            <linearGradient id={`cardBg-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isLose ? "#d1d6f5" : "#fbe8a4"} />
              <stop offset="55%" stopColor={isLose ? "#c0c7ec" : "#edd17b"} />
              <stop offset="100%" stopColor={isLose ? "#adb5e2" : "#cb983a"} />
            </linearGradient>

            {/* Ribbon Wing Gradients */}
            <linearGradient id={`ribbon-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isLose ? "#e2e6fb" : "#fff1b6"} />
              <stop offset="50%" stopColor={isLose ? "#9da7d8" : "#d99d31"} />
              <stop offset="100%" stopColor={isLose ? "#7984bd" : "#b87918"} />
            </linearGradient>

            <linearGradient id={`ribbonFold-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isLose ? "#6e79b2" : "#9c6211"} />
              <stop offset="100%" stopColor={isLose ? "#8f99cc" : "#c78823"} />
            </linearGradient>

            <linearGradient id={`wing-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor={isLose ? "#d8def9" : "#ffe89e"} />
              <stop offset="100%" stopColor={isLose ? "#9ba6d9" : "#e5ab3e"} />
            </linearGradient>

            <linearGradient id={`medOuter-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isLose ? "#e5e9fc" : "#fff2b3"} />
              <stop offset="50%" stopColor={isLose ? "#9ca7d9" : "#f1b846"} />
              <stop offset="100%" stopColor={isLose ? "#7580b8" : "#b77715"} />
            </linearGradient>

            <radialGradient id={`medInner-${uid}`} cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor={isLose ? "#b2bce6" : "#ffcf67"} />
              <stop offset="100%" stopColor={isLose ? "#7c87bd" : "#cc8519"} />
            </radialGradient>

            <linearGradient id={`paper-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isLose ? "#e6e8f4" : "#f8d88a"} />
              <stop offset="18%" stopColor={isLose ? "#ffffff" : "#fff2c6"} />
              <stop offset="100%" stopColor={isLose ? "#f5f6fc" : "#ffe7a3"} />
            </linearGradient>

            <filter id={`paperShadow-${uid}`} x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.22" />
            </filter>
          </defs>

          {/* Main Rounded Ticket Body */}
          <rect x="14" y="62" width="292" height="394" rx="22" fill={`url(#cardBg-${uid})`} />
          <rect
            x="15"
            y="63"
            width="290"
            height="392"
            rx="21"
            fill="none"
            stroke={isLose ? "rgba(255,255,255,0.45)" : "rgba(255,248,214,0.6)"}
            strokeWidth="1.5"
          />

          {/* Ribbon Curls Behind Card Top Corners */}
          <path
            d="M 14 78 Q 2 66 5 54 Q 14 50 42 64 L 46 84 Q 28 80 14 78 Z"
            fill={`url(#ribbon-${uid})`}
          />
          <path
            d="M 306 78 Q 318 66 315 54 Q 306 50 278 64 L 274 84 Q 292 80 306 78 Z"
            fill={`url(#ribbon-${uid})`}
          />

          {/* Ribbon Under-Folds */}
          <path d="M 14 78 Q 34 94 56 84 L 48 66 Z" fill={`url(#ribbonFold-${uid})`} />
          <path d="M 306 78 Q 286 94 264 84 L 272 66 Z" fill={`url(#ribbonFold-${uid})`} />

          {/* Main Curved Ribbon Banner */}
          <path
            d="M 28 70 Q 95 28 160 28 Q 225 28 292 70 L 272 86 Q 212 62 160 62 Q 108 62 48 86 Z"
            fill={`url(#ribbon-${uid})`}
          />

          {/* Left Wing */}
          <g fill={`url(#wing-${uid})`}>
            <path d="M 118 46 Q 92 24 88 8 Q 104 18 118 32 Z" />
            <path d="M 116 53 Q 82 40 78 24 Q 98 30 116 42 Z" />
            <path d="M 117 61 Q 84 58 84 42 Q 100 46 118 52 Z" />
            <path d="M 122 69 Q 94 72 94 58 Q 106 60 124 63 Z" />
          </g>

          {/* Right Wing */}
          <g fill={`url(#wing-${uid})`}>
            <path d="M 202 46 Q 228 24 232 8 Q 216 18 202 32 Z" />
            <path d="M 204 53 Q 238 40 242 24 Q 222 30 204 42 Z" />
            <path d="M 203 61 Q 236 58 236 42 Q 220 46 202 52 Z" />
            <path d="M 198 69 Q 226 72 226 58 Q 214 60 196 63 Z" />
          </g>

          {/* Center Winged Rocket Medallion */}
          <circle cx="160" cy="48" r="44" fill={`url(#medOuter-${uid})`} />
          <circle
            cx="160"
            cy="48"
            r="38"
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="2"
          />
          <circle cx="160" cy="48" r="33" fill={`url(#medInner-${uid})`} />
          <circle
            cx="160"
            cy="48"
            r="28"
            fill="none"
            stroke={isLose ? "rgba(255,255,255,0.35)" : "rgba(255,244,196,0.45)"}
            strokeWidth="1.5"
          />

          {/* Rocket Emblem inside Medallion */}
          <g fill="#ffffff" transform="translate(160, 48)">
            {/* Rocket body */}
            <path d="M 0 -22 C 9 -14 12 -3 11 9 L -11 9 C -12 -3 -9 -14 0 -22 Z" />
            {/* Left & Right Fins */}
            <path d="M -11 2 L -17 12 L -10 11 Z" />
            <path d="M 11 2 L 17 12 L 10 11 Z" />
            {/* Exhaust flame */}
            <path d="M -5 12 Q 0 23 0 23 Q 0 23 5 12 Z" fill={isLose ? "#e8ecff" : "#fff5cc"} />
            {/* Center circle + Lightning bolt */}
            <circle cx="0" cy="-4" r="5.5" fill={isLose ? "#7f8ac2" : "#cf891b"} />
            <path d="M 1 -8 L -2 -3.5 L 0.5 -3.5 L -1 0.5 L 2.5 -4.5 L 0 -4.5 Z" fill="#ffffff" />
          </g>

          {/* Ticket Slot Outer Bevel */}
          <rect
            x="33"
            y="246"
            width="254"
            height="26"
            rx="13"
            fill={isLose ? "#e5e8f8" : "#f7df96"}
          />
          {/* Ticket Slot Dark Recess */}
          <rect
            x="40"
            y="252"
            width="240"
            height="14"
            rx="7"
            fill={isLose ? "#5c647b" : "#784407"}
          />

          {/* Flared Curled Ticket Receipt Paper */}
          <path
            d="M 52 260 L 268 260 Q 272 318 286 364 Q 160 358 34 364 Q 48 318 52 260 Z"
            fill={`url(#paper-${uid})`}
            filter={`url(#paperShadow-${uid})`}
          />
        </svg>

        {/* Positioned Text Content Overlay inside Ticket Card */}
        <div className="absolute inset-x-0 top-[102px] bottom-0 flex flex-col items-center pointer-events-none">
          {/* l1: Congratulations / Sorry */}
          <h3
            id="Congratulations"
            className="text-[22px] font-extrabold tracking-tight leading-tight text-center"
            style={{ color: headingColor }}
          >
            {isLose ? "Sorry" : "Congratulations"}
          </h3>

          {/* l2: Lottery results */}
          <div className="mt-2.5 flex flex-col items-center gap-1.5">
            <span
              className="text-[11px] font-semibold"
              style={{ color: headingColor }}
            >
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
                style={{
                  background: isLose ? "#636b88" : "#40ad72",
                }}
              >
                {data.winNumber}
              </span>
              <span
                id="txtWinSize"
                className="px-2.5 py-1 rounded-md shadow-sm leading-none"
                style={{
                  background: data.winSize === "Big" ? "#ffa82e" : "#6da7f4",
                }}
              >
                {data.winSize}
              </span>
            </div>
          </div>

          {/* l3: Protruding Ticket Receipt Text */}
          <div className="mt-[60px] w-[210px] text-center space-y-0.5">
            <div
              className="text-[12px] font-bold"
              style={{ color: ticketTextColor }}
            >
              {isLose ? "Lose" : "Bonus"}
            </div>
            <div
              id="txtBonus"
              className="text-[21px] font-black tabular-nums leading-tight"
              style={{ color: ticketTextColor }}
            >
              {data.netAmount < 0
                ? `-₹${Math.abs(data.netAmount).toFixed(2)}`
                : `+₹${data.netAmount.toFixed(2)}`}
            </div>
            <div
              className="text-[10px] font-medium pt-0.5 leading-tight"
              style={{ color: ticketTextColor }}
            >
              Period:Win Go {data.modeLabel}{" "}
              <span id="txtperiodcounterone" className="font-semibold tabular-nums">
                {data.period}
              </span>
            </div>
          </div>

          {/* l4: Auto close checkbox at bottom left of ticket */}
          <button
            type="button"
            onClick={onToggleAutoClose}
            className="pointer-events-auto absolute left-7 bottom-7 flex items-center gap-2 text-[11px] font-semibold"
            style={{ color: footerTextColor }}
          >
            <span
              className={`w-5 h-5 rounded-full border border-white flex items-center justify-center transition ${
                autoClose ? "bg-white/40" : "bg-white/15"
              }`}
            >
              {autoClose && <Check className="w-3.5 h-3.5 stroke-[3]" style={{ color: footerTextColor }} />}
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
          className="absolute left-1/2 -translate-x-1/2 -bottom-12 w-8 h-8 rounded-full border-2 border-white/85 bg-black/45 text-white flex items-center justify-center hover:bg-black/70 transition"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
