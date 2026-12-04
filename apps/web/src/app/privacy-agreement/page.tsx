"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export default function PrivacyAgreementPage() {
  const router = useRouter();

  return (
    <div className="space-y-4">
      <div className="bg-white -mx-3 -mt-3 px-4 py-3.5 flex items-center gap-3 border-b border-slate-100">
        <button onClick={() => router.back()} className="p-1 text-[#1e2637]">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold text-[#1e2637] flex-1 text-center pr-6">
          Risk Disclosure Agreement
        </h1>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3 text-xs text-slate-600 leading-relaxed">
        <h2 className="text-sm font-bold text-[#1e2637]">1. Virtual-Credit Demo Platform</h2>
        <p>
          ZayranClub operates strictly as a non-redeemable virtual-credit demo gaming platform.
          Virtual credits (ZC) have no monetary value and cannot be exchanged for cash or fiat
          currency.
        </p>

        <h2 className="text-sm font-bold text-[#1e2637]">2. Privacy &amp; Data Protection</h2>
        <p>
          Your phone number, email, and session data are encrypted and used solely for account
          authentication, game history tracking, and platform security.
        </p>

        <h2 className="text-sm font-bold text-[#1e2637]">3. Age &amp; Responsible Play</h2>
        <p>
          Users must be 18 years or older to access ZayranClub. Please play responsibly.
        </p>
      </div>
    </div>
  );
}
