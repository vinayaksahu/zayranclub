"use client";

import React from "react";

export function PhoneGlyph({ active = true, className = "w-6 h-6" }: { active?: boolean; className?: string }) {
  const main = active ? "#f95959" : "#9aa1b1";
  const soft = active ? "#ffaaa4" : "#cfd4df";
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" fill={main} />
      <rect x="7.8" y="4.5" width="8.4" height="12.2" rx="1" fill={soft} />
      <circle cx="12" cy="19.1" r="1" fill="#ffffff" />
    </svg>
  );
}

export function EmailGlyph({ active = true, className = "w-6 h-6" }: { active?: boolean; className?: string }) {
  const main = active ? "#f95959" : "#9aa1b1";
  const flap = active ? "#ff9f96" : "#c6ccd8";
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="5.5" width="18" height="13" rx="2" fill={main} />
      <path d="M4 6.5L12 12.8L20 6.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 7L12 13.5L21 7V6.5C21 5.95 20.55 5.5 20 5.5H4C3.45 5.5 3 5.95 3 6.5V7Z" fill={flap} opacity="0.65" />
    </svg>
  );
}

export function LockGlyph({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 10.5V7.5C8 5.29 9.79 3.5 12 3.5C14.21 3.5 16 5.29 16 7.5V10.5"
        stroke="#f95959"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <rect x="5" y="10" width="14" height="10.5" rx="2.5" fill="#f95959" />
      <circle cx="12" cy="14.7" r="1.4" fill="#fff" />
      <rect x="11.2" y="15.3" width="1.6" height="2.6" rx="0.8" fill="#fff" />
    </svg>
  );
}

export function InviteGlyph({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" fill="#f95959" />
      <path d="M8.5 12H15.5M12 8.5V15.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <circle cx="3" cy="12" r="2" fill="#f7f8ff" />
      <circle cx="21" cy="12" r="2" fill="#f7f8ff" />
    </svg>
  );
}

export function HomeNavIcon({ active }: { active: boolean }) {
  if (active) {
    return (
      <svg viewBox="0 0 28 28" className="w-[24px] h-[24px]" fill="none" aria-hidden="true">
        <path
          d="M14 4L4.5 11.8V22.5C4.5 23.33 5.17 24 6 24H10.5V17.5C10.5 16.67 11.17 16 12 16H16C16.83 16 17.5 16.67 17.5 17.5V24H22C22.83 24 23.5 23.33 23.5 22.5V11.8L14 4Z"
          fill="#ffcfcb"
          stroke="#f95959"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M12 24V18H16V24" stroke="#f95959" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className="w-[24px] h-[24px]" fill="none" aria-hidden="true">
      <path
        d="M14 4L4.5 11.8V22.5C4.5 23.33 5.17 24 6 24H22C22.83 24 23.5 23.33 23.5 22.5V11.8L14 4Z"
        fill="#e7eaf2"
        stroke="#768096"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M11.5 24V18H16.5V24" stroke="#768096" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ActivityNavIcon({ active }: { active: boolean }) {
  const stroke = active ? "#f95959" : "#768096";
  const fill = active ? "#ffcfcb" : "#e7eaf2";
  return (
    <svg viewBox="0 0 28 28" className="w-[24px] h-[24px]" fill="none" aria-hidden="true">
      <rect x="5" y="7" width="18" height="16.5" rx="4" fill={fill} stroke={stroke} strokeWidth="1.9" />
      <path d="M10.5 11.5C10.5 13.43 12.07 15 14 15C15.93 15 17.5 13.43 17.5 11.5" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function PromotionNavIcon({ active }: { active: boolean }) {
  const stroke = active ? "#f95959" : "#768096";
  const fill = active ? "#ffcfcb" : "#e7eaf2";
  return (
    <svg viewBox="0 0 28 28" className="w-[24px] h-[24px]" fill="none" aria-hidden="true">
      <path
        d="M11 6.5L10 4.5H18L17 6.5"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 6.5H17C19.5 8.5 22.5 12 22.5 16.5C22.5 21 19.2 24 14 24C8.8 24 5.5 21 5.5 16.5C5.5 12 8.5 8.5 11 6.5Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <text
        x="14"
        y="19"
        textAnchor="middle"
        fill={stroke}
        fontSize="10"
        fontWeight="700"
        fontFamily="Arial, sans-serif"
      >
        $
      </text>
    </svg>
  );
}

export function AccountNavIcon({ active }: { active: boolean }) {
  const stroke = active ? "#f95959" : "#768096";
  const fill = active ? "#ffcfcb" : "#e7eaf2";
  return (
    <svg viewBox="0 0 28 28" className="w-[24px] h-[24px]" fill="none" aria-hidden="true">
      <path
        d="M14 5C19.25 5 23 8.85 23 14C23 19.15 19.25 23 14 23C8.75 23 5 19.15 5 14C5 10.6 6.8 7.6 9.6 6.05"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path d="M11 16.8C12 18.2 13 18.6 14.3 18.6C15.6 18.6 16.6 18.2 17.5 16.8" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="14" cy="5.5" r="1.2" fill={fill} />
    </svg>
  );
}

export function IndiaFlag({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} rounded-full overflow-hidden shrink-0`} aria-hidden="true">
      <rect width="24" height="8" y="0" fill="#FF9933" />
      <rect width="24" height="8" y="8" fill="#FFFFFF" />
      <rect width="24" height="8" y="16" fill="#138808" />
      <circle cx="12" cy="12" r="2.6" stroke="#000080" strokeWidth="0.9" fill="none" />
      <circle cx="12" cy="12" r="0.6" fill="#000080" />
    </svg>
  );
}

export function UkFlag({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} rounded-full overflow-hidden shrink-0`} aria-hidden="true">
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#FFFFFF" strokeWidth="4.5" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2.2" />
      <path d="M12 0V24M0 12H24" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.5" />
    </svg>
  );
}
