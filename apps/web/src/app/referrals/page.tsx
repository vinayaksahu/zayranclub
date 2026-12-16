"use client";

import React, { useEffect, useState } from "react";
import { Copy, ChevronRight, Users, UserPlus, Check } from "lucide-react";
import { getSessionUser } from "@/lib/zayran-store";

export default function ReferralsPage() {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [inviteCode, setInviteCode] = useState("ZT88733");
  const [activeTeamDetail, setActiveTeamDetail] = useState<string | null>(null);

  useEffect(() => {
    const user = getSessionUser();
    if (user?.referralCode) {
      setInviteCode(user.referralCode);
    }
  }, []);

  const shareUrl = `https://zayranclub.pages.dev/register?code=${inviteCode}`;

  return (
    <div className="bg-[#1f1f1f] min-h-screen px-3 py-3 space-y-3.5 pb-8">
      {/* Large Orange Commission Card + White Direct/Total Team Card (matching promotion.php) */}
      <div className="rounded-2xl overflow-hidden shadow-lg bg-white text-[#151515]">
        <div className="zanthium-orange-gradient px-4 pt-5 pb-6 text-white text-center space-y-1">
          <div className="text-3xl font-extrabold tabular-nums">13.11</div>
          <div className="text-xs font-bold">Yesterday&apos;s total commission</div>
        </div>

        <div className="border-b border-slate-100 grid grid-cols-2 py-2.5 px-3 text-xs font-semibold text-[#333]">
          <div className="flex items-center gap-1.5 justify-center">
            <Users className="w-4 h-4 text-[#f5820d]" />
            <span>Direct Team</span>
          </div>
          <div className="flex items-center gap-1.5 justify-center">
            <UserPlus className="w-4 h-4 text-[#f5820d]" />
            <span>Total Team</span>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-slate-100 py-4 px-2 text-center text-xs">
          <div className="space-y-3">
            <div>
              <div className="font-bold text-sm text-[#111] tabular-nums">9</div>
              <div className="text-[11px] text-slate-400">Direct Team Register</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Direct Team Deposit</div>
              <div className="font-semibold text-[#111] tabular-nums mt-0.5">₹0.00</div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="font-bold text-sm text-[#111] tabular-nums">18</div>
              <div className="text-[11px] text-slate-400">Team Register</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Team Deposit Amount</div>
              <div className="font-semibold text-[#111] tabular-nums mt-0.5">₹100.00</div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width Orange Pill INVITATION LINK */}
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(shareUrl);
          setCopiedLink(true);
          setTimeout(() => setCopiedLink(false), 1800);
        }}
        className="w-full py-3 rounded-full zanthium-orange-gradient text-white font-extrabold text-sm shadow-md active:scale-[0.99] transition"
      >
        {copiedLink ? "INVITATION LINK COPIED!" : "INVITATION LINK"}
      </button>

      {/* White Action Rows (matching step_36.png) */}
      <div className="space-y-2.5 text-[#151515]">
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(inviteCode);
            setCopiedCode(true);
            setTimeout(() => setCopiedCode(false), 1800);
          }}
          className="w-full bg-white rounded-xl p-3.5 flex items-center justify-between text-xs shadow-sm"
        >
          <span className="font-semibold flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-orange-100 text-[#f5820d] flex items-center justify-center font-bold">
              ID
            </span>
            Copy Invitation Code
          </span>
          <span className="flex items-center gap-1.5 text-slate-500 font-mono">
            {inviteCode}
            {copiedCode ? (
              <Check className="w-4 h-4 text-[#40ad72]" />
            ) : (
              <Copy className="w-4 h-4 text-[#f5820d]" />
            )}
          </span>
        </button>

        {[
          { label: "Today Register Team", count: "2 New Today" },
          { label: "Direct Team Details", count: "9 Direct Members" },
          { label: "All Team Details", count: "18 Total Members" },
        ].map((row) => (
          <div key={row.label} className="space-y-1">
            <button
              type="button"
              onClick={() =>
                setActiveTeamDetail((cur) => (cur === row.label ? null : row.label))
              }
              className="w-full bg-white rounded-xl p-3.5 flex items-center justify-between text-xs shadow-sm"
            >
              <span className="font-semibold flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-orange-100 text-[#f5820d] flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </span>
                {row.label}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
            {activeTeamDetail === row.label && (
              <div className="bg-[#2e2e2e] text-slate-200 rounded-xl p-3 text-xs flex justify-between">
                <span>{row.label} Summary</span>
                <span className="font-bold text-[#ff9801]">{row.count}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
