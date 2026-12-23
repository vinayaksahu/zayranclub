"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ShieldCheck } from "lucide-react";

export default function AboutDetailPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      {/* White Top Header matching reference /main/About/AboutDetail */}
      <header className="sticky top-0 z-[101] h-[49px] bg-white px-3 flex items-center justify-between shadow-[0_1px_0_rgba(0,0,0,0.04)]">
        <button
          type="button"
          onClick={() => router.back()}
          className="w-8 h-8 flex items-center justify-center rounded-full active:bg-[#f2f3f7] text-[#1e2637]"
          aria-label="Back"
        >
          <ChevronLeft className="w-[22px] h-[22px] stroke-[2.2]" />
        </button>
        <h1 className="text-[17px] font-medium text-[#1e2637]">Risk Disclosure Agreement</h1>
        <div className="w-8" />
      </header>

      <div className="px-4 pt-5 space-y-5">
        {/* Framed Certificate-Style Disclosure Graphic for ZayranClub Demo Platform */}
        <div className="bg-white p-2 border-[3px] border-[#0b1056] shadow-md">
          <div
            className="border border-[#c9b06b] px-4 py-6 text-center relative overflow-hidden"
            style={{
              background:
                "radial-gradient(circle at center, #fffdf4 0%, #f9efc6 62%, #f1dda0 100%)",
            }}
          >
            {/* Subtle radial seal watermark */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.09] pointer-events-none">
              <ShieldCheck className="w-48 h-48 text-[#0b1056]" />
            </div>

            <div className="relative z-10 space-y-2.5">
              <div className="text-[10.5px] font-serif font-bold tracking-[0.14em] text-[#11194f] uppercase">
                ZayranClub Virtual Gaming Platform
              </div>
              <div className="text-[20px] font-serif font-black text-[#0b1056] leading-tight">
                Platform Compliance Notice
              </div>
              <p className="text-[10px] text-[#333c66] max-w-[260px] mx-auto leading-relaxed">
                Non-redeemable virtual-credit entertainment &amp; simulation environment issued
                exclusively for:
              </p>
              <div className="py-1.5">
                <span className="text-[22px] font-bold text-[#0b1056] tracking-wide">
                  ZayranClub
                </span>
              </div>
              <div className="text-[10px] text-[#333c66] leading-snug">
                Operated strictly in demo / sandbox mode with zero real-money wagering.
              </div>

              <div className="pt-3 flex items-end justify-between text-left text-[9.5px] font-serif text-[#1e2637] border-t border-[#c9b06b]/60">
                <div className="space-y-1">
                  <div>
                    <span className="text-[#5c6278]">Reference ID:</span>{" "}
                    <span className="font-bold font-mono">ZC-DEMO-2026</span>
                  </div>
                  <div>
                    <span className="text-[#5c6278]">Effective:</span>{" "}
                    <span className="font-bold">December 2026</span>
                  </div>
                  <div>
                    <span className="text-[#5c6278]">Environment:</span>{" "}
                    <span className="font-bold">TESTNET SANDBOX</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="italic font-semibold text-[#0b1056] text-[12px]">
                    ZayranClub Compliance
                  </div>
                  <div className="text-[9px] text-[#5c6278]">Responsible Play Office</div>
                </div>
              </div>
            </div>
          </div>
          {/* Bottom ornamental accent bar matching framed certificate style */}
          <div
            className="h-3.5 mt-1"
            style={{
              background:
                "repeating-linear-gradient(90deg, #1b9ad8 0 28px, #f59e0b 28px 36px, #e11d48 36px 44px, #1b9ad8 44px 72px)",
            }}
          />
        </div>

        {/* Full Risk Disclosure Agreement Text */}
        <div className="bg-white rounded-[12px] p-4 shadow-[0_1px_6px_rgba(30,38,55,0.05)] space-y-3.5 text-[12.5px] text-[#566076] leading-relaxed">
          <section className="space-y-1">
            <h2 className="text-[14px] font-bold text-[#1e2637]">
              1. Entertainment &amp; Virtual-Credit Disclosure
            </h2>
            <p>
              ZayranClub is a virtual-credit demo gaming platform. All credits, bonuses, balances,
              and game payouts displayed across the site are simulated for entertainment and testing
              purposes and carry no real-world monetary value.
            </p>
          </section>

          <section className="space-y-1">
            <h2 className="text-[14px] font-bold text-[#1e2637]">
              2. Age Restriction (18+) &amp; Responsible Play
            </h2>
            <p>
              By accessing or registering on ZayranClub, you confirm you are at least 18 years of
              age or the legal age of majority in your jurisdiction. Always play responsibly and
              take regular breaks.
            </p>
          </section>

          <section className="space-y-1">
            <h2 className="text-[14px] font-bold text-[#1e2637]">
              3. Account Security &amp; Data Privacy
            </h2>
            <p>
              Keep your password and verification codes confidential. Never share account details
              in private chats or with unauthorized third parties. Official support is accessible
              solely through the Account tab.
            </p>
          </section>

          <section className="space-y-1">
            <h2 className="text-[14px] font-bold text-[#1e2637]">
              4. Game Fairness &amp; Transparency
            </h2>
            <p>
              Prediction games, crash rooms, and mini-games use server-side randomized outcomes
              with visible round histories. Automated scripts, exploits, or unfair manipulation are
              strictly prohibited.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
