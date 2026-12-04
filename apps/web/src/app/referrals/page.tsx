"use client";

import React, { useState } from "react";
import { Copy } from "lucide-react";

export default function ReferralsPage() {
  const [copied, setCopied] = useState(false);
  const inviteCode = "4412719247623";

  return (
    <div className="space-y-3">
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 py-6 text-white text-center space-y-1.5">
        <div className="text-3xl font-extrabold">13.11</div>
        <span className="inline-block px-4 py-1 rounded-full bg-white text-[#f95959] text-xs font-semibold">
          Yesterday&apos;s total commission
        </span>
        <div className="text-[11px] opacity-90">
          Upgrade the level to increase commission income
        </div>
      </div>

      <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
        <div className="daman-gradient text-white grid grid-cols-2 text-center py-2.5 text-xs font-semibold">
          <span>Direct subordinates</span>
          <span>Team subordinates</span>
        </div>
        <div className="grid grid-cols-2 divide-x divide-slate-100 p-3 text-center text-xs">
          <div className="space-y-2">
            <div>
              <div className="font-bold text-[#1e2637]">0</div>
              <div className="text-[11px] text-slate-400">Number of register</div>
            </div>
            <div>
              <div className="font-bold text-[#18b660]">0</div>
              <div className="text-[11px] text-slate-400">Deposit number</div>
            </div>
            <div>
              <div className="font-bold text-[#ffa82e]">0</div>
              <div className="text-[11px] text-slate-400">Deposit amount</div>
            </div>
          </div>
          <div className="space-y-2">
            <div>
              <div className="font-bold text-[#1e2637]">0</div>
              <div className="text-[11px] text-slate-400">Number of register</div>
            </div>
            <div>
              <div className="font-bold text-[#18b660]">1</div>
              <div className="text-[11px] text-slate-400">Deposit number</div>
            </div>
            <div>
              <div className="font-bold text-[#ffa82e]">100</div>
              <div className="text-[11px] text-slate-400">Deposit amount</div>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={() => {
          navigator.clipboard?.writeText(`https://zayranclub.ae/#/register?code=${inviteCode}`);
          setCopied(true);
        }}
        className="w-full py-3 rounded-full daman-gradient text-white font-bold text-sm shadow"
      >
        {copied ? "INVITATION LINK COPIED!" : "INVITATION LINK"}
      </button>

      <div className="bg-white rounded-xl p-3.5 flex items-center justify-between text-xs shadow-sm">
        <span className="font-semibold text-slate-700">Copy invitation code</span>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(inviteCode);
            setCopied(true);
          }}
          className="flex items-center gap-1.5 text-slate-500 font-mono"
        >
          {inviteCode} <Copy className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
