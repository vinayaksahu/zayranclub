"use client";

import React, { useState } from "react";
import { Gift, Award, Users, Percent, Trophy, Sparkles, CalendarCheck } from "lucide-react";

const shortcuts = [
  { label: "Activity Award", icon: Award, color: "text-[#f95959]" },
  { label: "Invitation bonus", icon: Users, color: "text-[#ffa82e]" },
  { label: "Betting rebate", icon: Percent, color: "text-[#18b660]" },
  { label: "Super Jackpot", icon: Trophy, color: "text-[#c86eff]" },
  { label: "Invite Wheel", icon: Sparkles, color: "text-[#6da7f4]" },
];

const banners = [
  "ZayranClub Official Creator Program",
  "10-Day Top-Up Demo Bonus",
  "Win Go Win Streak Bonus",
  "Royal Ascent High Multiplier Bonus",
  "Weekly Mystery Demo Bonus",
];

export default function RewardsPage() {
  const [claimed, setClaimed] = useState(false);
  const [giftCode, setGiftCode] = useState("");
  const [giftMsg, setGiftMsg] = useState("");

  return (
    <div className="space-y-3.5">
      {/* Coral Header Summary */}
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 py-5 text-white space-y-3 rounded-b-3xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] opacity-90">Today&apos;s bonus</div>
            <div className="text-xl font-extrabold">₹0.00</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] opacity-90">Total bonus</div>
            <div className="text-xl font-extrabold">₹4,107.37</div>
          </div>
        </div>
        <button className="px-4 py-1 rounded-full bg-white text-[#f95959] text-xs font-bold shadow">
          Bonus details
        </button>
      </div>

      {/* 5 Shortcut Tiles */}
      <div className="bg-white rounded-2xl p-3 shadow-sm grid grid-cols-5 gap-1.5 text-center">
        {shortcuts.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="flex flex-col items-center gap-1">
              <div className="w-10 h-10 rounded-xl bg-[#f7f8ff] flex items-center justify-center">
                <Icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <span className="text-[10px] text-slate-600 leading-tight">{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* 2 Feature Cards: Gifts & Attendance Bonus */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white rounded-2xl p-3.5 shadow-sm space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#1e2637]">
            <Gift className="w-4 h-4 text-[#f95959]" /> Gifts
          </div>
          <input
            type="text"
            value={giftCode}
            onChange={(e) => setGiftCode(e.target.value)}
            placeholder="Redemption code"
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#f7f8ff] text-xs border border-slate-200"
          />
          <button
            onClick={() => setGiftMsg(giftCode ? "Demo gift applied!" : "Enter a code")}
            className="w-full py-1.5 rounded-full daman-gradient text-white text-xs font-bold"
          >
            Receive
          </button>
          {giftMsg && <div className="text-[10px] text-[#18b660] font-semibold">{giftMsg}</div>}
        </div>

        <div className="bg-white rounded-2xl p-3.5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1e2637]">
              <CalendarCheck className="w-4 h-4 text-[#ffa82e]" /> Attendance bonus
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Daily sign-in streak: +250.00 ZC
            </p>
          </div>
          <button
            disabled={claimed}
            onClick={() => setClaimed(true)}
            className="w-full py-1.5 rounded-full daman-gradient text-white text-xs font-bold disabled:opacity-50"
          >
            {claimed ? "Checked In" : "Check In"}
          </button>
        </div>
      </div>

      {/* Activity Banner List */}
      <div className="space-y-2">
        {banners.map((b, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-3.5 shadow-sm flex items-center justify-between border border-slate-100"
          >
            <span className="text-xs font-bold text-[#1e2637]">{b}</span>
            <span className="px-3 py-1 rounded-full bg-[#f7f8ff] text-[#f95959] text-[10px] font-bold">
              View
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
