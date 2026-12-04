"use client";

import React, { useState } from "react";
import { Copy, Users } from "lucide-react";

export default function ReferralsPage() {
  const [copied, setCopied] = useState(false);
  const inviteCode = "ZAYRAN-DXB-888";

  return (
    <div className="space-y-5">
      <div className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/25 space-y-3">
        <div className="flex items-center gap-2 text-amber-300 font-bold">
          <Users className="w-5 h-5" /> Promotion & Referral Program
        </div>
        <p className="text-xs text-zinc-400">
          Invite friends to ZayranClub Demo Edition and earn virtual credit rewards.
        </p>
        <div className="flex items-center justify-between p-3 rounded-xl bg-[#090b0f] border border-amber-500/20">
          <span className="text-sm font-mono text-amber-300">{inviteCode}</span>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(inviteCode);
              setCopied(true);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg gold-gradient text-black font-bold text-xs"
          >
            <Copy className="w-3.5 h-3.5" /> {copied ? "Copied" : "Copy Code"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#12161f] border border-amber-500/15">
          <div className="text-xs text-zinc-400">Direct Subordinates</div>
          <div className="text-xl font-bold text-amber-300 mt-1">14</div>
        </div>
        <div className="p-4 rounded-xl bg-[#12161f] border border-amber-500/15">
          <div className="text-xs text-zinc-400">Referral Rewards</div>
          <div className="text-xl font-bold text-amber-300 mt-1">1,250.00 ZC</div>
        </div>
      </div>
    </div>
  );
}
