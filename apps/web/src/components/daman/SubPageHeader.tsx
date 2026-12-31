"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface SubPageHeaderProps {
  title: string;
  rightLabel?: string;
  rightHref?: string;
  onRightClick?: () => void;
  variant?: "white" | "coral";
  backHref?: string;
}

export function SubPageHeader({
  title,
  rightLabel,
  rightHref,
  onRightClick,
  variant = "white",
  backHref,
}: SubPageHeaderProps) {
  const router = useRouter();
  const isCoral = variant === "coral";

  return (
    <header
      className={`sticky top-0 z-[101] h-[49px] px-3 flex items-center justify-between ${
        isCoral
          ? "daman-gradient text-white"
          : "bg-white text-[#1e2637] shadow-[0_1px_0_rgba(0,0,0,0.05)]"
      }`}
    >
      {backHref ? (
        <Link
          href={backHref}
          className={`w-8 h-8 flex items-center justify-center rounded-full shrink-0 ${
            isCoral ? "active:bg-white/15" : "active:bg-slate-100"
          }`}
          aria-label="Back"
        >
          <ChevronLeft className="w-[22px] h-[22px] stroke-[2.2]" />
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => router.back()}
          className={`w-8 h-8 flex items-center justify-center rounded-full shrink-0 ${
            isCoral ? "active:bg-white/15" : "active:bg-slate-100"
          }`}
          aria-label="Back"
        >
          <ChevronLeft className="w-[22px] h-[22px] stroke-[2.2]" />
        </button>
      )}

      <h1 className="text-[16.5px] font-semibold truncate px-2">{title}</h1>

      <div className="min-w-[32px] flex justify-end shrink-0">
        {rightLabel && rightHref ? (
          <Link
            href={rightHref}
            className={`text-[12px] font-medium whitespace-nowrap ${
              isCoral ? "text-white/95" : "text-[#f95959]"
            }`}
          >
            {rightLabel}
          </Link>
        ) : rightLabel && onRightClick ? (
          <button
            type="button"
            onClick={onRightClick}
            className={`text-[12px] font-medium whitespace-nowrap ${
              isCoral ? "text-white/95" : "text-[#f95959]"
            }`}
          >
            {rightLabel}
          </button>
        ) : null}
      </div>
    </header>
  );
}
