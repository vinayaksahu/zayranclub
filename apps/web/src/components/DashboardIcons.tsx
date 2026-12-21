"use client";

import React from "react";

export function GoldStarAvatar({ size = 62 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id="avatarRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff9bb2" />
          <stop offset="100%" stopColor="#ff6584" />
        </linearGradient>
        <radialGradient id="coinFace" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#fff4a8" />
          <stop offset="65%" stopColor="#ffc83b" />
          <stop offset="100%" stopColor="#e69100" />
        </radialGradient>
      </defs>
      <circle cx="36" cy="36" r="34" fill="url(#avatarRim)" />
      <circle cx="36" cy="36" r="29" fill="url(#coinFace)" />
      <circle cx="36" cy="36" r="23" fill="none" stroke="#fff2b2" strokeWidth="2.5" opacity="0.8" />
      <path
        d="M36 18 L41.2 28.6 L52.9 30.3 L44.4 38.5 L46.4 50.2 L36 44.7 L25.6 50.2 L27.6 38.5 L19.1 30.3 L30.8 28.6 Z"
        fill="#d97706"
        stroke="#fff3b0"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function QuickActionIcon({
  kind,
}: {
  kind: "wallet" | "deposit" | "withdraw" | "p2p" | "vip";
}) {
  if (kind === "wallet") {
    return (
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <rect x="6" y="10" width="28" height="22" rx="6" fill="#ff7379" />
        <path d="M8 12 C8 8.5 11 7 16 7 H28 V12 H8 Z" fill="#ffb3b7" />
        <rect x="23" y="17" width="12" height="8" rx="4" fill="#ff9ea3" />
        <circle cx="27" cy="21" r="2" fill="#fff" />
      </svg>
    );
  }
  if (kind === "deposit") {
    return (
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <ellipse cx="20" cy="14" rx="10" ry="6" fill="#f59e0b" />
        <path d="M9 14 H31 L29 31 C28.6 33 27 34 25 34 H15 C13 34 11.4 33 11 31 Z" fill="#fdba74" />
        <circle cx="20" cy="24" r="5" fill="#fb923c" opacity="0.6" />
      </svg>
    );
  }
  if (kind === "withdraw") {
    return (
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <rect x="6" y="9" width="28" height="22" rx="5" fill="#60a5fa" />
        <rect x="6" y="14" width="28" height="5" fill="#93c5fd" />
        <rect x="11" y="23" width="8" height="3" rx="1.5" fill="#dbeafe" />
      </svg>
    );
  }
  if (kind === "p2p") {
    return (
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="12" cy="14" r="4" fill="#f59e0b" />
        <path d="M6 25 C6 21 9 19 12 19 C15 19 18 21 18 25" fill="#fbbf24" />
        <circle cx="28" cy="14" r="4" fill="#f59e0b" />
        <path d="M22 25 C22 21 25 19 28 19 C31 19 34 21 34 25" fill="#fbbf24" />
        <path d="M14 11 H26 M23 8 L26 11 L23 14" stroke="#10b981" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M26 29 H14 M17 26 L14 29 L17 32" stroke="#10b981" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
      <polygon points="12,8 28,8 35,18 20,34 5,18" fill="#5eead4" />
      <polygon points="12,8 28,8 32,18 20,34 8,18" fill="#2dd4bf" opacity="0.6" />
      <path d="M15 14 L20 26 L25 14" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MenuCardIcon({
  variant,
}: {
  variant: "transaction" | "orange" | "blue";
}) {
  if (variant === "transaction") {
    return (
      <svg width="36" height="36" viewBox="0 0 40 40" className="shrink-0" aria-hidden="true">
        <rect x="4" y="6" width="26" height="28" rx="6" fill="#2cd4a3" />
        <rect x="9" y="13" width="16" height="2.6" rx="1.3" fill="#ffffff" />
        <rect x="9" y="18.5" width="13" height="2.6" rx="1.3" fill="#ffffff" />
        <rect x="9" y="24" width="10" height="2.6" rx="1.3" fill="#ffffff" />
        <circle cx="29" cy="29" r="8" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
        <path d="M25 27.5 H32 M30 25.5 L32 27.5 M33 30.5 H26 M28 32.5 L26 30.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (variant === "orange") {
    return (
      <svg width="36" height="36" viewBox="0 0 40 40" className="shrink-0" aria-hidden="true">
        <rect x="5" y="6" width="26" height="28" rx="6" fill="#f5a623" />
        <path d="M13 6 H23 V18 L18 14.5 L13 18 Z" fill="#f97316" />
        <rect x="10" y="24" width="16" height="2.5" rx="1.2" fill="#fde68a" />
      </svg>
    );
  }
  return (
    <svg width="36" height="36" viewBox="0 0 40 40" className="shrink-0" aria-hidden="true">
      <rect x="4" y="8" width="28" height="24" rx="5" fill="#6caeff" />
      <rect x="4" y="13" width="28" height="5" fill="#9bc9ff" />
      <rect x="9" y="24" width="7" height="2.6" rx="1.3" fill="#dbeafe" />
      <rect x="18" y="24" width="4" height="2.6" rx="1.3" fill="#dbeafe" />
    </svg>
  );
}

export function GameCircleThumb({
  index,
}: {
  index: number;
}) {
  const palettes = [
    ["#a855f7", "#ec4899", "88"],
    ["#f59e0b", "#ef4444", "777"],
    ["#3b82f6", "#06b6d4", "K3"],
    ["#f59e0b", "#ea580c", "CR"],
    ["#8b5cf6", "#4c1d95", "LJ"],
    ["#0ea5e9", "#1d4ed8", "TR"],
    ["#e50539", "#991b1b", "✈"],
    ["#6366f1", "#4f46e5", "💎"],
    ["#10b981", "#0d9488", "🚀"],
    ["#14b8a6", "#3b82f6", "♠"],
    ["#eab308", "#dc2626", "🎡"],
    ["#f43f5e", "#db2777", "AB"],
  ];
  const [c1, c2, badge] = palettes[index % palettes.length];
  return (
    <div
      className="w-14 h-14 rounded-full p-0.5 shadow-lg mx-auto flex items-center justify-center relative overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
    >
      <div className="w-full h-full rounded-full border-2 border-white/50 flex items-center justify-center bg-black/15">
        <span className="text-white font-black text-base drop-shadow">{badge}</span>
      </div>
      <div className="absolute -top-2 -left-2 w-7 h-7 rounded-full bg-white/25 blur-[2px]" />
    </div>
  );
}
