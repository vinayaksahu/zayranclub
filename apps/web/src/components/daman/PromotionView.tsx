"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  BookOpen,
  Check,
  ChevronRight,
  Coins,
  Copy,
  Headphones,
  Percent,
  Share2,
  Users,
} from "lucide-react";
import {
  getSessionUser,
  loadZayranStore,
  type ZayranStoreState,
  type ZayranUser,
} from "@/lib/zayran-store";
import { PORTAL_PATHS } from "@/lib/portal-paths";
import { computeUserReferralSummary } from "@/lib/bdg-referral";

export function PromotionView() {
  const [user, setUser] = useState<ZayranUser | null>(null);
  const [store, setStore] = useState<ZayranStoreState | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const sync = () => {
      try {
        setStore(loadZayranStore());
        setUser(getSessionUser());
      } catch {
        // ignore
      }
    };
    sync();
    window.addEventListener("zayran-auth-change", sync);
    window.addEventListener("zayran-store-change", sync);
    return () => {
      window.removeEventListener("zayran-auth-change", sync);
      window.removeEventListener("zayran-store-change", sync);
    };
  }, []);

  const inviteCode = user?.referralCode || "ZT88733";
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${PORTAL_PATHS.memberRegister}?code=${encodeURIComponent(inviteCode)}`
      : `https://zayranclub.pages.dev${PORTAL_PATHS.memberRegister}?code=${encodeURIComponent(inviteCode)}`;

  const summary = useMemo(() => {
    if (!store)
      return computeUserReferralSummary(
        { users: [], deposits: [] } as unknown as ZayranStoreState,
        null
      );
    return computeUserReferralSummary(store, user);
  }, [store, user]);

  const copyText = (text: string, which: "link" | "code") => {
    navigator.clipboard?.writeText(text);
    if (which === "link") {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-6">
      {/* White Header */}
      <header className="sticky top-0 z-[101] h-[49px] bg-white px-3 flex items-center justify-between shadow-[0_1px_0_rgba(0,0,0,0.03)]">
        <div className="w-8" />
        <h1 className="text-[18px] font-medium text-[#1e2637]">Agency</h1>
        <Link
          href="/promotion/subordinates"
          className="w-8 h-8 flex items-center justify-center text-[#f95959]"
          aria-label="New subordinates"
        >
          <Users className="w-5 h-5" />
        </Link>
      </header>

      {/* Coral Hero Commission Section */}
      <section
        className="relative px-3 pt-6 pb-[74px] text-white text-center"
        style={{
          backgroundImage:
            "url(/daman/ui/promotion-bg.png), linear-gradient(90deg, #f95959 0%, #ff9a8e 100%)",
          backgroundSize: "cover, cover",
          backgroundPosition: "center, center",
        }}
      >
        <div className="text-[28px] font-semibold tabular-nums leading-tight">
          {summary.yesterdayCommission.toFixed(2)}
        </div>
        <div className="inline-flex items-center justify-center mt-2 px-4 h-[26px] rounded-full bg-white text-[#f95959] text-[13px] font-medium shadow-sm">
          Yesterday&apos;s total commission
        </div>
        <p className="text-[11.5px] mt-2 opacity-95">
          Agency {summary.agencyLevel.level} · Upgrade the level to increase commission income
        </p>
      </section>

      {/* Overlapping Subordinates Card */}
      <div className="mx-3 -mt-[54px] relative z-10 bg-white rounded-[11px] overflow-hidden shadow-[0_4px_14px_rgba(30,38,55,0.08)] text-[#1e2637]">
        <div className="grid grid-cols-2 h-[41px] bg-[#f95959] text-white text-[13px] font-medium">
          <div className="flex items-center justify-center border-r border-white/20">
            Direct subordinates
          </div>
          <div className="flex items-center justify-center">Team subordinates</div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-[#eef0f6] py-3.5 text-center">
          <div className="space-y-3 px-2">
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">
                {summary.direct.registers}
              </div>
              <div className="text-[11px] text-[#768096]">Number of register</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#18b660] tabular-nums">
                {summary.direct.depositCount}
              </div>
              <div className="text-[11px] text-[#768096]">Deposit number</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#feaa57] tabular-nums">
                {summary.direct.depositAmount.toLocaleString("en-IN")}
              </div>
              <div className="text-[11px] text-[#768096]">Deposit amount</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">
                {summary.direct.firstDepositors}
              </div>
              <div className="text-[11px] text-[#768096] leading-tight">
                Number of people making first deposit
              </div>
            </div>
          </div>

          <div className="space-y-3 px-2">
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">
                {summary.team.registers}
              </div>
              <div className="text-[11px] text-[#768096]">Number of register</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#18b660] tabular-nums">
                {summary.team.depositCount}
              </div>
              <div className="text-[11px] text-[#768096]">Deposit number</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#feaa57] tabular-nums">
                {summary.team.depositAmount.toLocaleString("en-IN")}
              </div>
              <div className="text-[11px] text-[#768096]">Deposit amount</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">
                {summary.team.firstDepositors}
              </div>
              <div className="text-[11px] text-[#768096] leading-tight">
                Number of people making first deposit
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body below overlapping card */}
      <div className="mt-4 px-3 space-y-3">
        <div className="flex gap-2">
          <Link
            href="/promotion/share"
            className="flex-1 h-[40px] rounded-full daman-gradient text-white text-[14.5px] font-bold flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(249,89,89,0.28)] active:scale-[0.985] transition"
          >
            <Share2 className="w-4 h-4" />
            INVITATION LINK
          </Link>
          <button
            type="button"
            onClick={() => copyText(shareUrl, "link")}
            className="px-4 h-[40px] rounded-full bg-white border border-[#f95959]/40 text-[#f95959] text-[12.5px] font-bold shrink-0"
          >
            {copiedLink ? "Copied!" : "Copy"}
          </button>
        </div>

        {/* Deep-link Menu List Rows */}
        <div className="space-y-2.5 pt-1">
          <Link
            href="/activity/invitation-bonus"
            className="w-full bg-white rounded-[10px] px-3.5 py-3 flex items-center justify-between shadow-[0_1px_4px_rgba(30,38,55,0.04)]"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#1e2637]">
              <Award className="w-[24px] h-[24px] text-[#f95959]" />
              <span>Partner rewards</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
          </Link>

          <button
            type="button"
            onClick={() => copyText(inviteCode, "code")}
            className="w-full bg-white rounded-[10px] px-3.5 py-3 flex items-center justify-between shadow-[0_1px_4px_rgba(30,38,55,0.04)]"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#1e2637]">
              <Copy className="w-[22px] h-[22px] text-[#f95959]" />
              <span>Copy invitation code</span>
            </span>
            <span className="flex items-center gap-1.5 text-[13px] text-[#768096] font-mono">
              {inviteCode}
              {copiedCode ? (
                <Check className="w-4 h-4 text-[#18b660]" />
              ) : (
                <Copy className="w-4 h-4 text-[#768096]" />
              )}
            </span>
          </button>

          {[
            { label: "Subordinate data", href: "/promotion/team-report", icon: Users },
            { label: "Commission detail", href: "/promotion/commission", icon: Coins },
            { label: "Invitation rules", href: "/promotion/rules", icon: BookOpen },
            { label: "Agent line customer service", href: "/promotion/service", icon: Headphones },
            { label: "Rebate ratio", href: "/promotion/rebate-ratio", icon: Percent },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="w-full bg-white rounded-[10px] px-3.5 py-3 flex items-center justify-between shadow-[0_1px_4px_rgba(30,38,55,0.04)]"
              >
                <span className="flex items-center gap-3 text-[14px] text-[#1e2637]">
                  <Icon className="w-[22px] h-[22px] text-[#f95959]" />
                  <span>{item.label}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
              </Link>
            );
          })}
        </div>

        {/* Bottom Promotion Data Card */}
        <div className="bg-white rounded-[10px] p-3.5 shadow-[0_1px_6px_rgba(30,38,55,0.05)] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[14.5px] font-semibold text-[#1e2637]">
              <BarChart3 className="w-5 h-5 text-[#f95959]" />
              <span>Promotion data</span>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#fff1f0] text-[#f95959]">
              {summary.agencyLevel.level}
            </span>
          </div>
          <div className="grid grid-cols-2 divide-x divide-[#eef0f6] text-center gap-y-3">
            <div className="py-1">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">
                {summary.weekCommission.toFixed(2)}
              </div>
              <div className="text-[11.5px] text-[#768096]">This Week</div>
            </div>
            <div className="py-1">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">
                {summary.totalCommission.toFixed(2)}
              </div>
              <div className="text-[11.5px] text-[#768096]">Total commission</div>
            </div>
            <div className="py-1 border-t border-[#eef0f6] pt-3">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">
                {summary.direct.registers}
              </div>
              <div className="text-[11.5px] text-[#768096]">Direct Subordinate</div>
            </div>
            <div className="py-1 border-t border-[#eef0f6] pt-3">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">
                {summary.team.registers}
              </div>
              <div className="text-[11.5px] text-[#768096] px-2 leading-tight">
                Total number of subordinates in the team
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
