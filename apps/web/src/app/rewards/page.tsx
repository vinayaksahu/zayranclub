"use client";

import React, { useEffect, useState } from "react";
import { Gift, Award, Users, Percent, Trophy, Sparkles, CalendarCheck, X } from "lucide-react";
import {
  INITIAL_PROMOTIONS,
  PromotionsConfig,
  getSessionUser,
  loadZayranStore,
  saveZayranStore,
} from "@/lib/zayran-store";

type PromoModalKey =
  | "activityAward"
  | "invitationBonus"
  | "bettingRebate"
  | "superJackpot"
  | "inviteWheel"
  | null;

export default function RewardsPage() {
  const [promos, setPromos] = useState<PromotionsConfig>(INITIAL_PROMOTIONS);
  const [claimedToday, setClaimedToday] = useState(false);
  const [attendanceDay, setAttendanceDay] = useState(1);
  const [attendanceMsg, setAttendanceMsg] = useState("");
  const [giftCode, setGiftCode] = useState("");
  const [giftMsg, setGiftMsg] = useState("");
  const [giftError, setGiftError] = useState(false);
  const [activeModal, setActiveModal] = useState<PromoModalKey>(null);
  const [wheelWinMsg, setWheelWinMsg] = useState("");
  const [totalBonusEarned, setTotalBonusEarned] = useState(4107.37);
  const [todayBonusEarned, setTodayBonusEarned] = useState(0);

  useEffect(() => {
    const sync = () => {
      setPromos(loadZayranStore().promotions);
    };
    sync();
    window.addEventListener("zayran-store-change", sync);
    return () => window.removeEventListener("zayran-store-change", sync);
  }, []);

  const creditUserBonus = (amount: number) => {
    setTodayBonusEarned((t) => Number((t + amount).toFixed(2)));
    setTotalBonusEarned((t) => Number((t + amount).toFixed(2)));
    const user = getSessionUser();
    if (user) {
      const store = loadZayranStore();
      saveZayranStore({
        ...store,
        users: store.users.map((u) =>
          u.id === user.id ? { ...u, balance: Number((u.balance + amount).toFixed(2)) } : u
        ),
      });
    }
  };

  const handleGiftRedeem = () => {
    const clean = giftCode.trim().toUpperCase();
    setGiftError(false);
    if (!clean) {
      setGiftError(true);
      setGiftMsg("Enter a gift code (e.g. ZAYRAN500)");
      return;
    }
    const store = loadZayranStore();
    if (!store.promotions.gifts.enabled) {
      setGiftError(true);
      setGiftMsg("Gift redemptions are paused.");
      return;
    }
    const found = store.promotions.gifts.codes.find((c) => c.code.toUpperCase() === clean);
    if (!found || !found.active || found.usedCount >= found.maxUses) {
      setGiftError(true);
      setGiftMsg("Invalid, expired, or exhausted gift code.");
      return;
    }
    const nextStore = {
      ...store,
      promotions: {
        ...store.promotions,
        gifts: {
          ...store.promotions.gifts,
          codes: store.promotions.gifts.codes.map((c) =>
            c.code === found.code ? { ...c, usedCount: c.usedCount + 1 } : c
          ),
        },
      },
    };
    saveZayranStore(nextStore);
    creditUserBonus(found.amount);
    setGiftMsg(`Redeemed ${found.code} for +₹${found.amount} ZC!`);
    setGiftCode("");
  };

  const handleCheckIn = () => {
    if (claimedToday || !promos.attendanceBonus.enabled) return;
    const dayCfg =
      promos.attendanceBonus.days.find((d) => d.day === attendanceDay) ||
      promos.attendanceBonus.days[0];
    const amt = dayCfg?.reward ?? 250;
    creditUserBonus(amt);
    setClaimedToday(true);
    setAttendanceMsg(`Day ${attendanceDay} checked in: +₹${amt} ZC!`);
    setAttendanceDay((d) => (d >= 7 ? 1 : d + 1));
  };

  const handleSpinWheel = () => {
    if (!promos.inviteWheel.enabled || promos.inviteWheel.segments.length === 0) return;
    const segs = promos.inviteWheel.segments;
    const totalWeight = segs.reduce((a, s) => a + Math.max(1, s.weight), 0);
    let r = Math.random() * totalWeight;
    let picked = segs[0];
    for (const seg of segs) {
      r -= Math.max(1, seg.weight);
      if (r <= 0) {
        picked = seg;
        break;
      }
    }
    creditUserBonus(picked.amount);
    setWheelWinMsg(`You won ${picked.label} (+₹${picked.amount} ZC credited)!`);
  };

  const shortcuts: {
    id: Exclude<PromoModalKey, null>;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    enabled: boolean;
  }[] = [
    {
      id: "activityAward",
      label: promos.activityAward.title,
      icon: Award,
      color: "text-[#f95959]",
      enabled: promos.activityAward.enabled,
    },
    {
      id: "invitationBonus",
      label: promos.invitationBonus.title,
      icon: Users,
      color: "text-[#ffa82e]",
      enabled: promos.invitationBonus.enabled,
    },
    {
      id: "bettingRebate",
      label: promos.bettingRebate.title,
      icon: Percent,
      color: "text-[#18b660]",
      enabled: promos.bettingRebate.enabled,
    },
    {
      id: "superJackpot",
      label: promos.superJackpot.title,
      icon: Trophy,
      color: "text-[#c86eff]",
      enabled: promos.superJackpot.enabled,
    },
    {
      id: "inviteWheel",
      label: promos.inviteWheel.title,
      icon: Sparkles,
      color: "text-[#6da7f4]",
      enabled: promos.inviteWheel.enabled,
    },
  ];

  const todayRewardPreview =
    promos.attendanceBonus.days.find((d) => d.day === attendanceDay)?.reward ?? 250;

  return (
    <div className="space-y-3.5">
      {/* Coral Header Summary */}
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 py-5 text-white space-y-3 rounded-b-3xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] opacity-90">Today&apos;s bonus</div>
            <div className="text-xl font-extrabold tabular-nums">
              ₹{todayBonusEarned.toFixed(2)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] opacity-90">Total bonus</div>
            <div className="text-xl font-extrabold tabular-nums">
              ₹{totalBonusEarned.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
        <button
          onClick={() => setActiveModal("activityAward")}
          className="px-4 py-1 rounded-full bg-white text-[#f95959] text-xs font-bold shadow"
        >
          Bonus details
        </button>
      </div>

      {/* 5 Shortcut Tiles */}
      <div className="bg-white rounded-2xl p-3 shadow-sm grid grid-cols-5 gap-1.5 text-center">
        {shortcuts.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              onClick={() => setActiveModal(s.id)}
              className={`flex flex-col items-center gap-1 ${!s.enabled ? "opacity-45" : ""}`}
            >
              <div className="w-10 h-10 rounded-xl bg-[#f7f8ff] flex items-center justify-center">
                <Icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <span className="text-[10px] text-slate-600 leading-tight">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2 Feature Cards: Gifts & Attendance Bonus */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white rounded-2xl p-3.5 shadow-sm space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#1e2637]">
            <Gift className="w-4 h-4 text-[#f95959]" /> {promos.gifts.title}
          </div>
          <input
            type="text"
            value={giftCode}
            onChange={(e) => setGiftCode(e.target.value)}
            placeholder="Try ZAYRAN500"
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#f7f8ff] text-xs border border-slate-200 uppercase"
          />
          <button
            onClick={handleGiftRedeem}
            className="w-full py-1.5 rounded-full daman-gradient text-white text-xs font-bold"
          >
            Receive
          </button>
          {giftMsg && (
            <div
              className={`text-[10px] font-semibold ${
                giftError ? "text-[#fb5b5b]" : "text-[#18b660]"
              }`}
            >
              {giftMsg}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-3.5 shadow-sm flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1e2637]">
              <CalendarCheck className="w-4 h-4 text-[#ffa82e]" /> {promos.attendanceBonus.title}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Day {attendanceDay} reward: +₹{todayRewardPreview}.00 ZC
            </p>
            {attendanceMsg && (
              <div className="text-[10px] text-[#18b660] font-semibold mt-0.5">{attendanceMsg}</div>
            )}
          </div>
          <button
            disabled={claimedToday || !promos.attendanceBonus.enabled}
            onClick={handleCheckIn}
            className="w-full py-1.5 rounded-full daman-gradient text-white text-xs font-bold disabled:opacity-50"
          >
            {claimedToday ? "Checked In" : "Check In"}
          </button>
        </div>
      </div>

      {/* Activity Banner List */}
      <div className="space-y-2">
        {promos.banners
          .filter((b) => b.active)
          .map((b) => (
            <div
              key={b.id}
              onClick={() => setActiveModal("activityAward")}
              className="bg-white rounded-2xl p-3.5 shadow-sm flex items-center justify-between border border-slate-100 cursor-pointer"
            >
              <div>
                <div className="text-xs font-bold text-[#1e2637]">{b.title}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{b.rewardText}</div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#f7f8ff] text-[#f95959] text-[10px] font-bold shrink-0">
                View
              </span>
            </div>
          ))}
      </div>

      {/* Promotion Detail Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] bg-white rounded-t-3xl sm:rounded-3xl p-4 space-y-3 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-extrabold text-[#1e2637]">
                {promos[activeModal].title}
              </h3>
              <button
                onClick={() => {
                  setActiveModal(null);
                  setWheelWinMsg("");
                }}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500">{promos[activeModal].subtitle}</p>

            {activeModal === "activityAward" && (
              <div className="space-y-2 text-xs">
                {promos.activityAward.tiers.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-[#f7f8ff] flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-[#1e2637]">{t.label}</div>
                      <div className="text-[10px] text-slate-400">
                        Target: ₹{t.targetWager.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full daman-gradient text-white font-bold">
                      +₹{t.reward}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeModal === "invitationBonus" && (
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-800 text-[11px] font-semibold">
                  L1: {promos.invitationBonus.level1CommissionPct}% • L2:{" "}
                  {promos.invitationBonus.level2CommissionPct}% • L3:{" "}
                  {promos.invitationBonus.level3CommissionPct}%
                </div>
                {promos.invitationBonus.tiers.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-[#f7f8ff] flex items-center justify-between"
                  >
                    <span className="font-bold">Invite {t.invitees} qualified friends</span>
                    <span className="font-extrabold text-[#18b660]">+₹{t.reward} ZC</span>
                  </div>
                ))}
              </div>
            )}

            {activeModal === "bettingRebate" && (
              <div className="space-y-2 text-xs">
                {promos.bettingRebate.rates.map((r) => (
                  <div
                    key={r.category}
                    className="p-3 rounded-xl bg-[#f7f8ff] flex items-center justify-between"
                  >
                    <span className="font-bold">{r.category}</span>
                    <span className="font-extrabold text-[#18b660]">{r.ratePct}% Cashback</span>
                  </div>
                ))}
              </div>
            )}

            {activeModal === "superJackpot" && (
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl daman-gradient text-white text-center">
                  <div className="text-[11px] opacity-90">Live Super Jackpot Pool</div>
                  <div className="text-2xl font-black">
                    ₹{promos.superJackpot.poolDisplayAmount.toLocaleString("en-IN")}
                  </div>
                </div>
                {promos.superJackpot.tiers.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-[#f7f8ff] flex items-center justify-between"
                  >
                    <span className="font-bold">Hit {t.minMultiplier}x+ Multiplier</span>
                    <span className="font-extrabold text-[#c86eff]">+₹{t.reward} ZC</span>
                  </div>
                ))}
              </div>
            )}

            {activeModal === "inviteWheel" && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  {promos.inviteWheel.segments.map((seg) => (
                    <div
                      key={seg.id}
                      className="p-2 rounded-xl bg-[#f7f8ff] border border-slate-200 flex items-center justify-between"
                    >
                      <span className="font-bold text-[#1e2637]">{seg.label}</span>
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleSpinWheel}
                  className="w-full py-2.5 rounded-full daman-gradient text-white font-bold shadow"
                >
                  Spin Demo Invite Wheel
                </button>
                {wheelWinMsg && (
                  <div className="text-center font-bold text-[#18b660]">{wheelWinMsg}</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
