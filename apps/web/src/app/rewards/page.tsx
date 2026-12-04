"use client";

import React, { useState } from "react";
import { Gift, CheckCircle2 } from "lucide-react";

export default function RewardsPage() {
  const [claimed, setClaimed] = useState(false);

  return (
    <div className="space-y-5">
      <div className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/25 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold gold-text">Activity & Daily Rewards</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Claim non-redeemable virtual demo credits daily
          </p>
        </div>
        <Gift className="w-8 h-8 text-amber-300" />
      </div>

      <div className="p-5 rounded-2xl bg-[#12161f] border border-amber-500/20 flex items-center justify-between">
        <div>
          <div className="font-bold text-sm">Daily Royal Check-In Bonus</div>
          <div className="text-xs text-zinc-400">+250.00 ZC Virtual Credits</div>
        </div>
        <button
          disabled={claimed}
          onClick={() => setClaimed(true)}
          className="px-4 py-2 rounded-xl gold-gradient text-black font-bold text-xs disabled:opacity-50 flex items-center gap-1.5"
        >
          {claimed ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Claimed
            </>
          ) : (
            "Claim Bonus"
          )}
        </button>
      </div>
    </div>
  );
}
