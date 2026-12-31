"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { getSessionUser } from "@/lib/zayran-store";
import { getUserExt, loadBdgExt, type BdgEventBanner } from "@/lib/bdg-referral";

export function ActivityView() {
  const [todayBonus, setTodayBonus] = useState(0);
  const [totalBonus, setTotalBonus] = useState(0);
  const [banners, setBanners] = useState<BdgEventBanner[]>([]);

  useEffect(() => {
    const sync = () => {
      try {
        const ext = loadBdgExt();
        const user = getSessionUser();
        const uExt = getUserExt(ext, user?.id);
        const todayStr = new Date().toISOString().slice(0, 10);
        const bonusTx = (uExt.transactions || []).filter((t) =>
          ["INVITATION_BONUS", "ATTENDANCE_BONUS", "WEEKLY_PASS", "REBATE", "GIFT", "JACKPOT", "VIP_REWARD"].includes(t.type)
        );
        const sumTotal = bonusTx.reduce((s, t) => s + Math.max(0, t.amount), 0);
        const sumToday = bonusTx
          .filter((t) => t.createdAt.startsWith(todayStr))
          .reduce((s, t) => s + Math.max(0, t.amount), 0);
        setTodayBonus(Number(sumToday.toFixed(2)));
        setTotalBonus(Number((sumTotal || uExt.attendanceAccumulated + uExt.rebateTotal).toFixed(2)));
        setBanners(ext.eventBanners.filter((b) => b.active));
      } catch {
        // ignore
      }
    };
    sync();
    window.addEventListener("zayran-auth-change", sync);
    window.addEventListener("zayran-bdg-ext-change", sync);
    return () => {
      window.removeEventListener("zayran-auth-change", sync);
      window.removeEventListener("zayran-bdg-ext-change", sync);
    };
  }, []);

  const shortcuts = [
    { href: "/activity/weekly-pass", label: "Activity Award", img: "/daman/activity/reward.png" },
    { href: "/activity/invitation-bonus", label: "Invitation bonus", img: "/daman/activity/invite-bonus.png" },
    { href: "/activity/rebate", label: "Betting rebate", img: "/daman/activity/rebate.png" },
    { href: "/activity/super-jackpot", label: "Super Jackpot", img: "/daman/activity/jackpot.png" },
    { href: "/turntable", label: "Invite Wheel", img: "/daman/activity/invite-wheel.png", dot: true },
  ];

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-4">
      {/* Top coral navbar */}
      <header className="sticky top-0 z-[101] h-[49px] daman-gradient flex items-center justify-center">
        <BrandLogo variant="white" size="md" />
      </header>

      {/* Coral bonus banner */}
      <section className="daman-gradient px-4 pt-3 pb-5 text-white text-center space-y-3.5">
        <div className="grid grid-cols-2 divide-x divide-white/60">
          <div>
            <div className="text-[12.5px] opacity-95">Today&apos;s bonus</div>
            <div className="text-[20px] font-bold tabular-nums mt-0.5">
              ₹{todayBonus.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-[12.5px] opacity-95">Total bonus</div>
            <div className="text-[20px] font-bold tabular-nums mt-0.5">
              ₹{totalBonus.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <Link
          href="/activity/bonus"
          className="inline-flex items-center justify-center w-[150px] h-[38px] rounded-full bg-white text-[#f95959] border border-[#f95959] text-[14.5px] font-semibold shadow-sm active:scale-95 transition"
        >
          Bonus details
        </Link>
      </section>

      <div className="px-3 py-3.5 space-y-4">
        {/* 5-Column Quick Icon Tiles (Exact BDG Layout) */}
        <div className="grid grid-cols-5 gap-1.5 text-center">
          {shortcuts.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="flex flex-col items-center gap-1.5 relative active:scale-95 transition"
            >
              <div className="relative w-[42px] h-[42px] rounded-[11px] overflow-hidden shadow-sm bg-white flex items-center justify-center">
                <img src={s.img} alt={s.label} className="w-full h-full object-contain" />
                {s.dot && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#fa5b5b] ring-2 ring-white" />
                )}
              </div>
              <span className="text-[10px] text-[#768096] leading-tight">{s.label}</span>
            </Link>
          ))}
        </div>

        {/* 2-Column Feature Cards: Gifts & Attendance bonus */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/activity/gifts"
            className="bg-white rounded-[8px] overflow-hidden shadow-[0_2px_8px_rgba(30,38,55,0.06)] text-left flex flex-col active:scale-[0.98] transition"
          >
            <img
              src="/daman/activity/gifts-banner.png"
              alt="Gifts"
              className="w-full h-[106px] object-cover"
            />
            <div className="p-2.5 space-y-1">
              <div className="text-[13.5px] font-bold text-[#1e2637]">Gifts</div>
              <p className="text-[11px] text-[#768096] leading-snug">
                Enter the redemption code to receive gift rewards
              </p>
            </div>
          </Link>

          <Link
            href="/activity/attendance"
            className="bg-white rounded-[8px] overflow-hidden shadow-[0_2px_8px_rgba(30,38,55,0.06)] text-left flex flex-col active:scale-[0.98] transition"
          >
            <img
              src="/daman/activity/attendance-banner.png"
              alt="Attendance bonus"
              className="w-full h-[106px] object-cover"
            />
            <div className="p-2.5 space-y-1">
              <div className="text-[13.5px] font-bold text-[#1e2637]">Attendance bonus</div>
              <p className="text-[11px] text-[#768096] leading-snug">
                The more consecutive days you sign in, the higher the reward will be.
              </p>
            </div>
          </Link>
        </div>

        {/* Vertical Event Banner Feed (All 12 BDG Banners, Admin Editable) */}
        <div className="space-y-3.5">
          {banners.map((banner, idx) => (
            <Link
              key={banner.id}
              href={banner.href || `/activity/detail?id=${encodeURIComponent(banner.id)}`}
              className="w-full bg-white rounded-[11px] overflow-hidden shadow-[0_2px_10px_rgba(30,38,55,0.07)] text-left block active:scale-[0.99] transition"
            >
              <img
                src={banner.img}
                alt={banner.title}
                className="w-full h-[139px] object-cover"
                loading={idx < 2 ? "eager" : "lazy"}
              />
              <div className="px-3 py-2.5 flex items-center justify-between gap-2">
                <span className="text-[14.5px] font-semibold text-[#1e2637] truncate">
                  {banner.title}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#fff1f0] text-[#f95959] text-[10px] font-bold shrink-0">
                  {banner.tag}
                </span>
              </div>
            </Link>
          ))}
          <div className="text-center text-[12px] text-[#768096] py-2">No more</div>
        </div>
      </div>
    </div>
  );
}
