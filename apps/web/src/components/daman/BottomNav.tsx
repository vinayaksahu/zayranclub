"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AccountNavIcon,
  ActivityNavIcon,
  HomeNavIcon,
  PromotionNavIcon,
} from "./DamanIcons";

export function BottomNav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isActivity = pathname === "/rewards" || pathname === "/activity";
  const isPromotion = pathname === "/referrals" || pathname === "/promotion";
  const isAccount = pathname === "/profile" || pathname === "/main";

  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[400px] h-[69px] z-[150] select-none"
      aria-label="Primary navigation"
    >
      {/* Curved white notched backdrop from reference */}
      <img
        src="/daman/ui/tabbar-bg.png"
        alt=""
        className="absolute inset-0 w-full h-full object-fill pointer-events-none"
        aria-hidden="true"
      />

      {/* 5 Items */}
      <div className="relative z-10 h-full grid grid-cols-5 items-end pb-[7px] px-0.5">
        <Link
          href="/"
          className="flex flex-col items-center justify-end gap-[2px] leading-none"
        >
          <HomeNavIcon active={isHome} />
          <span
            className={`text-[11.5px] mt-[2px] ${
              isHome ? "text-[#f95959] font-medium" : "text-[#768096]"
            }`}
          >
            Home
          </span>
        </Link>

        <Link
          href="/activity"
          className="relative flex flex-col items-center justify-end gap-[2px] leading-none"
        >
          <div className="relative">
            <ActivityNavIcon active={isActivity} />
            <span
              className="absolute -top-[1px] -right-[2px] w-[7.5px] h-[7.5px] rounded-full bg-[#fa5b5b] ring-1 ring-white"
              aria-hidden="true"
            />
          </div>
          <span
            className={`text-[11.5px] mt-[2px] ${
              isActivity ? "text-[#f95959] font-medium" : "text-[#768096]"
            }`}
          >
            Activity
          </span>
        </Link>

        {/* Center raised wheel button */}
        <Link
          href="/turntable"
          className="relative flex flex-col items-center justify-end leading-none"
          aria-label="Invite Wheel Get ₹500"
        >
          <div className="absolute bottom-[3px] left-1/2 -translate-x-1/2 w-[78px] h-[78px] pointer-events-none flex items-center justify-center">
            <img
              src="/daman/ui/wheel.png"
              alt="Spin wheel"
              className="w-full h-full object-contain drop-shadow-[0_2px_6px_rgba(249,89,89,0.2)]"
            />
          </div>
          <span className="relative z-10 text-[13px] font-bold text-[#f95959] whitespace-nowrap pb-[1px]">
            Get ₹500
          </span>
        </Link>

        <Link
          href="/promotion"
          className="flex flex-col items-center justify-end gap-[2px] leading-none"
        >
          <PromotionNavIcon active={isPromotion} />
          <span
            className={`text-[11.5px] mt-[2px] ${
              isPromotion ? "text-[#f95959] font-medium" : "text-[#768096]"
            }`}
          >
            Promotion
          </span>
        </Link>

        <Link
          href="/main"
          className="flex flex-col items-center justify-end gap-[2px] leading-none"
        >
          <AccountNavIcon active={isAccount} />
          <span
            className={`text-[11.5px] mt-[2px] ${
              isAccount ? "text-[#f95959] font-medium" : "text-[#768096]"
            }`}
          >
            Account
          </span>
        </Link>
      </div>
    </nav>
  );
}
