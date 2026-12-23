"use client";

import React from "react";

interface BrandLogoProps {
  variant?: "white" | "coral";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandLogo({ variant = "coral", size = "md", className = "" }: BrandLogoProps) {
  const iconFill = variant === "white" ? "#FFFFFF" : "#f95959";
  const accentFill = variant === "white" ? "#ffd6d2" : "#ff8b7e";
  const textColor = variant === "white" ? "text-white" : "text-[#e94335]";
  const sizeClasses =
    size === "sm"
      ? "h-[24px] text-[18px] gap-1.5"
      : size === "lg"
      ? "h-[34px] text-[25px] gap-2"
      : "h-[28px] text-[22px] gap-1.5";
  const iconSize = size === "sm" ? 22 : size === "lg" ? 30 : 25;

  return (
    <span className={`inline-flex items-center select-none leading-none ${sizeClasses} ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M5.5 7.5H27.5L31.5 14L23.5 28.5H4.5L9.5 21H20.5L23.5 15.5H10.5L5.5 7.5Z"
          fill={iconFill}
        />
        <path
          d="M9.5 17.5L15 17.5L11.5 23.5H6L9.5 17.5Z"
          fill={accentFill}
        />
        <circle cx="17.5" cy="18.2" r="2.2" fill={variant === "white" ? "#f95959" : "#ffffff"} />
      </svg>
      <span
        className={`font-black tracking-tight italic ${textColor}`}
        style={{ fontFamily: "'Inter', 'Poppins', 'Roboto', sans-serif", letterSpacing: "-0.03em" }}
      >
        Zayran
      </span>
    </span>
  );
}
