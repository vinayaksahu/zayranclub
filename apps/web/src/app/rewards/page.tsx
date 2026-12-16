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
      color: "text-[#ff9801]",
      enabled: promos.activityAward.enabled,
    },
    {
      id: "invitationBonus",
      label: promos.invitationBonus.title,
      icon: Users,
      color: "text-[#f97316]",
      enabled: promos.invitationBonus.enabled,
    },
    {
      id: "bettingRebate",
      label: promos.bettingRebate.title,
      icon: Percent,
      color: "text-[#40ad72]",
      enabled: promos.bettingRebate.enabled,
    },
    {
      id: "superJackpot",
      label: promos.superJackpot.title,
      icon: Trophy,
      color: "text-[#b659fe]",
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
    <div className="bg-[#1f1f1f] min-h-screen pb-8 space-y-3.5">
      {/* Orange Activity Banner (matching /User/activity.php) */}
      <div className="zanthium-orange-gradient px-4 pt-3 pb-5 text-white space-y-2.5">
        <div className="text-base font-semibold">Activity</div>
        <div className="text-[11px] opacity-95">
          Please Remember to follow the Event Page !!!
        </div>
        <div className="pt-1 flex items-center justify-between bg-black/15 rounded-xl p-3">
          <div>
            <div className="text-[10px] opacity-90">Today&apos;s bonus</div>
            <div className="text-lg font-extrabold tabular-nums">
              ₹{todayBonusEarned.toFixed(2)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] opacity-90">Total bonus</div>
            <div className="text-lg font-extrabold tabular-nums">
              ₹{totalBonusEarned.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      <div className="px-3 space-y-3.5">
        {/* 5 Shortcut Tiles */}
        <div className="bg-[#2e2e2e] rounded-2xl p-3 shadow-sm grid grid-cols-5 gap-1.5 text-center">
          {shortcuts.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveModal(s.id)}
                className={`flex flex-col items-center gap-1 ${!s.enabled ? "opacity-45" : ""}`}
              >
                <div className="w-10 h-10 rounded-xl bg-[#3A3A3A] flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <span className="text-[10px] text-slate-200 leading-tight">{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* 2 Feature White Cards: Gifts & Attendance Bonus (matching step_34.png) */}
        <div className="grid grid-cols-2 gap-2.5 text-[#151515]">
          <div className="bg-white rounded-xl overflow-hidden shadow-sm flex flex-col">
            <div className="h-24 bg-gradient-to-br from-[#ff8a7a] to-[#ff5f52] flex items-center justify-center text-white">
              <Gift className="w-10 h-10 drop-shadow" />
            </div>
            <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
              <div className="text-xs font-bold">{promos.gifts.title}</div>
              <input
                type="text"
                value={giftCode}
                onChange={(e) => setGiftCode(e.target.value)}
                placeholder="Try ZAYRAN500"
                className="w-full px-2 py-1.5 rounded-lg bg-slate-100 text-xs border border-slate-200 uppercase"
              />
              <button
                type="button"
                onClick={handleGiftRedeem}
                className="w-full py-1.5 rounded-full zanthium-orange-gradient text-white text-xs font-bold"
              >
                Receive
              </button>
              {giftMsg && (
                <div
                  className={`text-[10px] font-semibold ${
                    giftError ? "text-[#fd565c]" : "text-[#40ad72]"
                  }`}
                >
                  {giftMsg}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl overflow-hidden shadow-sm flex flex-col">
            <div className="h-24 bg-gradient-to-br from-[#ffb366] to-[#f97316] flex items-center justify-center text-white">
              <CalendarCheck className="w-10 h-10 drop-shadow" />
            </div>
            <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold">{promos.attendanceBonus.title}</div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Day {attendanceDay} reward: +₹{todayRewardPreview}.00 ZC
                </p>
                {attendanceMsg && (
                  <div className="text-[10px] text-[#40ad72] font-semibold mt-0.5">
                    {attendanceMsg}
                  </div>
                )}
              </div>
              <button
                type="button"
                disabled={claimedToday || !promos.attendanceBonus.enabled}
                onClick={handleCheckIn}
                className="w-full py-1.5 rounded-full zanthium-orange-gradient text-white text-xs font-bold disabled:opacity-50"
              >
                {claimedToday ? "Checked In" : "Check In"}
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width Promo Banner Cards (matching step_34.png) */}
        <div className="space-y-3">
          {promos.banners
            .filter((b) => b.active)
            .map((b, idx) => (
              <div
                key={b.id}
                onClick={() => setActiveModal("activityAward")}
                className="bg-white rounded-xl overflow-hidden shadow-md cursor-pointer text-[#151515]"
              >
                <div
                  className={`h-24 p-3 flex flex-col justify-between text-white ${
                    idx % 2 === 0
                      ? "bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#b45309]"
                      : "bg-gradient-to-r from-[#ea580c] via-[#f97316] to-[#c2410c]"
                  }`}
                >
                  <span className="self-start px-2 py-0.5 rounded bg-black/25 text-[9px] font-extrabold uppercase">
                    {b.tag}
                  </span>
                  <div className="text-base font-black tracking-tight uppercase drop-shadow">
                    {b.rewardText}
                  </div>
                </div>
                <div className="px-3 py-2.5 flex items-center justify-between">
                  <div className="text-xs font-extrabold uppercase">{b.title}</div>
                  <span className="text-[10px] font-bold text-[#e67401]">View &gt;</span>
                </div>
              </div>
            ))}
          <div className="text-center text-xs text-slate-400 py-2">No more</div>
        </div>
      </div>

      {/* Promotion Detail Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => {
            setActiveModal(null);
            setWheelWinMsg("");
          }}
        >
          <div
            className="w-full max-w-[420px] bg-[#292929] rounded-t-2xl sm:rounded-2xl p-4 space-y-3 shadow-2xl max-h-[85vh] overflow-y-auto text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <h3 className="text-sm font-extrabold">{promos[activeModal].title}</h3>
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  setWheelWinMsg("");
                }}
                className="p-1.5 rounded-full bg-[#3A3A3A] text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">{promos[activeModal].subtitle}</p>

            {activeModal === "activityAward" && (
              <div className="space-y-2 text-xs">
                {promos.activityAward.tiers.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-[#3A3A3A] flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-white">{t.label}</div>
                      <div className="text-[10px] text-slate-400">
                        Target: ₹{t.targetWager.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full zanthium-orange-gradient text-white font-bold">
                      +₹{t.reward}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeModal === "invitationBonus" && (
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-amber-950/60 text-amber-300 text-[11px] font-semibold">
                  L1: {promos.invitationBonus.level1CommissionPct}% • L2:{" "}
                  {promos.invitationBonus.level2CommissionPct}% • L3:{" "}
                  {promos.invitationBonus.level3CommissionPct}%
                </div>
                {promos.invitationBonus.tiers.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-[#3A3A3A] flex items-center justify-between"
                  >
                    <span className="font-bold">Invite {t.invitees} qualified friends</span>
                    <span className="font-extrabold text-[#40ad72]">+₹{t.reward} ZC</span>
                  </div>
                ))}
              </div>
            )}

            {activeModal === "bettingRebate" && (
              <div className="space-y-2 text-xs">
                {promos.bettingRebate.rates.map((r) => (
                  <div
                    key={r.category}
                    className="p-3 rounded-xl bg-[#3A3A3A] flex items-center justify-between"
                  >
                    <span className="font-bold">{r.category}</span>
                    <span className="font-extrabold text-[#40ad72]">{r.ratePct}% Cashback</span>
                  </div>
                ))}
              </div>
            )}

            {activeModal === "superJackpot" && (
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl zanthium-orange-gradient text-white text-center">
                  <div className="text-[11px] opacity-90">Live Super Jackpot Pool</div>
                  <div className="text-2xl font-black">
                    ₹{promos.superJackpot.poolDisplayAmount.toLocaleString("en-IN")}
                  </div>
                </div>
                {promos.superJackpot.tiers.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-[#3A3A3A] flex items-center justify-between"
                  >
                    <span className="font-bold">Hit {t.minMultiplier}x+ Multiplier</span>
                    <span className="font-extrabold text-[#b659fe]">+₹{t.reward} ZC</span>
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
                      className="p-2 rounded-xl bg-[#3A3A3A] border border-white/10 flex items-center justify-between"
                    >
                      <span className="font-bold text-white">{seg.label}</span>
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleSpinWheel}
                  className="w-full py-2.5 rounded-full zanthium-orange-gradient text-white font-bold shadow"
                >
                  Spin Demo Invite Wheel
                </button>
                {wheelWinMsg && (
                  <div className="text-center font-bold text-[#40ad72]">{wheelWinMsg}</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
