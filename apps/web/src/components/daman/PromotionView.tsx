"use client";

import React, { useEffect, useState } from "react";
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
  Users,
  X,
} from "lucide-react";
import { getSessionUser } from "@/lib/zayran-store";
import { PORTAL_PATHS } from "@/lib/portal-paths";

export function PromotionView() {
  const [inviteCode, setInviteCode] = useState("ZT88733");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [modal, setModal] = useState<null | string>(null);

  useEffect(() => {
    try {
      const user = getSessionUser();
      if (user?.referralCode) {
        setInviteCode(user.referralCode);
      }
    } catch {
      // ignore
    }
  }, []);

  const shareUrl = `https://zayranclub.pages.dev${PORTAL_PATHS.memberRegister}?code=${inviteCode}`;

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
        <button
          type="button"
          onClick={() => setModal("Subordinate data")}
          className="w-8 h-8 flex items-center justify-center text-[#f95959]"
          aria-label="Subordinate data"
        >
          <Users className="w-5 h-5" />
        </button>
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
        <div className="text-[28px] font-semibold tabular-nums leading-tight">0</div>
        <div className="inline-flex items-center justify-center mt-2 px-4 h-[26px] rounded-full bg-white text-[#f95959] text-[13px] font-medium shadow-sm">
          Yesterday&apos;s total commission
        </div>
        <p className="text-[11.5px] mt-2 opacity-95">
          Upgrade the level to increase commission income
        </p>
      </section>

      {/* Overlapping Subordinates Card in normal flow */}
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
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">9</div>
              <div className="text-[11px] text-[#768096]">Number of register</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#18b660] tabular-nums">3</div>
              <div className="text-[11px] text-[#768096]">Deposit number</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#feaa57] tabular-nums">1,500</div>
              <div className="text-[11px] text-[#768096]">Deposit amount</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">2</div>
              <div className="text-[11px] text-[#768096] leading-tight">
                Number of people making first deposit
              </div>
            </div>
          </div>

          <div className="space-y-3 px-2">
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">18</div>
              <div className="text-[11px] text-[#768096]">Number of register</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#18b660] tabular-nums">6</div>
              <div className="text-[11px] text-[#768096]">Deposit number</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#feaa57] tabular-nums">4,200</div>
              <div className="text-[11px] text-[#768096]">Deposit amount</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">4</div>
              <div className="text-[11px] text-[#768096] leading-tight">
                Number of people making first deposit
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body below overlapping card */}
      <div className="mt-4 px-3 space-y-3">
        {/* INVITATION LINK CTA */}
        <button
          type="button"
          onClick={() => copyText(shareUrl, "link")}
          className="w-[352px] max-w-full mx-auto h-[38px] rounded-full daman-gradient text-white text-[15px] font-bold flex items-center justify-center shadow-[0_4px_12px_rgba(249,89,89,0.28)] active:scale-[0.985] transition"
        >
          {copiedLink ? "INVITATION LINK COPIED!" : "INVITATION LINK"}
        </button>

        {/* Menu List Rows */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => setModal("Partner rewards")}
            className="w-full bg-white rounded-[10px] px-3.5 py-3 flex items-center justify-between shadow-[0_1px_4px_rgba(30,38,55,0.04)]"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#1e2637]">
              <Award className="w-[24px] h-[24px] text-[#f95959]" />
              <span>Partner rewards</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
          </button>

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
            { label: "Subordinate data", icon: Users },
            { label: "Commission detail", icon: Coins },
            { label: "Invitation rules", icon: BookOpen },
            { label: "Agent line customer service", icon: Headphones },
            { label: "Rebate ratio", icon: Percent },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setModal(item.label)}
                className="w-full bg-white rounded-[10px] px-3.5 py-3 flex items-center justify-between shadow-[0_1px_4px_rgba(30,38,55,0.04)]"
              >
                <span className="flex items-center gap-3 text-[14px] text-[#1e2637]">
                  <Icon className="w-[22px] h-[22px] text-[#f95959]" />
                  <span>{item.label}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
              </button>
            );
          })}
        </div>

        {/* Bottom Promotion Data Card */}
        <div className="bg-white rounded-[10px] p-3.5 shadow-[0_1px_6px_rgba(30,38,55,0.05)] space-y-3">
          <div className="flex items-center gap-2 text-[14.5px] font-semibold text-[#1e2637]">
            <BarChart3 className="w-5 h-5 text-[#f95959]" />
            <span>Promotion data</span>
          </div>
          <div className="grid grid-cols-2 divide-x divide-[#eef0f6] text-center gap-y-3">
            <div className="py-1">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">13.11</div>
              <div className="text-[11.5px] text-[#768096]">This Week</div>
            </div>
            <div className="py-1">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">248.60</div>
              <div className="text-[11.5px] text-[#768096]">Total commission</div>
            </div>
            <div className="py-1 border-t border-[#eef0f6] pt-3">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">9</div>
              <div className="text-[11.5px] text-[#768096]">Direct Subordinate</div>
            </div>
            <div className="py-1 border-t border-[#eef0f6] pt-3">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">18</div>
              <div className="text-[11.5px] text-[#768096] px-2 leading-tight">
                Total number of subordinates in the team
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Modal */}
      {modal && (
        <div
          className="fixed inset-0 z-[480] bg-black/55 flex items-center justify-center p-5"
          onClick={() => setModal(null)}
        >
          <div
            className="w-full max-w-[330px] bg-white rounded-[14px] overflow-hidden shadow-2xl animate-popup-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[46px] daman-gradient px-4 flex items-center justify-between text-white">
              <span className="text-[15px] font-bold">{modal}</span>
              <button type="button" onClick={() => setModal(null)} aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 text-[13px] text-[#768096] space-y-3 leading-relaxed">
              {modal === "Invitation rules" ? (
                <p>
                  Share your invitation link with friends. Earn multi-tier rebates on Level 1, Level
                  2, and Level 3 valid team turnover automatically every day.
                </p>
              ) : modal === "Rebate ratio" ? (
                <div className="space-y-2 text-[#1e2637]">
                  <div className="flex justify-between p-2 rounded-lg bg-[#f7f8ff]">
                    <span>Lottery (Win Go / K3 / 5D)</span>
                    <span className="font-bold text-[#f95959]">0.6%</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-[#f7f8ff]">
                    <span>Slots &amp; Fishing</span>
                    <span className="font-bold text-[#f95959]">0.8%</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-[#f7f8ff]">
                    <span>Casino &amp; Sports</span>
                    <span className="font-bold text-[#f95959]">0.5%</span>
                  </div>
                </div>
              ) : (
                <p>
                  Your agency metrics and subordinate rewards update live based on your invite code{" "}
                  <span className="font-mono font-bold text-[#1e2637]">{inviteCode}</span>.
                </p>
              )}
              <button
                type="button"
                onClick={() => setModal(null)}
                className="w-full h-[38px] rounded-full daman-gradient text-white font-bold text-[14px]"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
