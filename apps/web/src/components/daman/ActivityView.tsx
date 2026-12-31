"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import {
  INITIAL_PROMOTIONS,
  PromotionsConfig,
  getSessionUser,
  loadZayranStore,
  saveZayranStore,
} from "@/lib/zayran-store";
import {
  BDG_ATTENDANCE_TIERS,
  BDG_INVITATION_BONUS_TIERS,
  BDG_JACKPOT_TABLE,
} from "@/lib/bdg-referral";

type ActivityModalKey =
  | "activityAward"
  | "invitationBonus"
  | "bettingRebate"
  | "superJackpot"
  | "inviteWheel"
  | "gifts"
  | "attendance"
  | "bonusDetails"
  | null;

const EVENT_BANNERS = [
  { img: "/daman/activity/banner-0.png", title: "Zayran Official Creator Program", modal: "activityAward" as const },
  { img: "/daman/activity/banner-1.png", title: "Zayran Official Announcement", modal: "bonusDetails" as const },
  { img: "/daman/activity/banner-2.png", title: "Zayran 10-Day Top-Up Bonus", modal: "activityAward" as const },
  { img: "/daman/activity/banner-3.png", title: "Zayran Win Go Win Streak Bonus", modal: "superJackpot" as const },
  { img: "/daman/activity/banner-4.png", title: "Zayran Aviator High Multiplier Bonus", modal: "superJackpot" as const },
  { img: "/daman/activity/banner-5.png", title: "Zayran Weekly Mystery Bonus", modal: "activityAward" as const },
  { img: "/daman/activity/banner-6.png", title: "Zayran Elite Agent Rewards", modal: "invitationBonus" as const },
];

export function ActivityView() {
  const [promos, setPromos] = useState<PromotionsConfig>(INITIAL_PROMOTIONS);
  const [activeModal, setActiveModal] = useState<ActivityModalKey>(null);
  const [todayBonus, setTodayBonus] = useState(0);
  const [totalBonus, setTotalBonus] = useState(4107.37);
  const [giftCode, setGiftCode] = useState("");
  const [giftMsg, setGiftMsg] = useState("");
  const [giftError, setGiftError] = useState(false);
  const [attendanceDay, setAttendanceDay] = useState(1);
  const [claimedToday, setClaimedToday] = useState(false);
  const [attendanceMsg, setAttendanceMsg] = useState("");
  const [wheelWinMsg, setWheelWinMsg] = useState("");

  useEffect(() => {
    const sync = () => {
      try {
        setPromos(loadZayranStore().promotions);
      } catch {
        // ignore
      }
    };
    sync();
    window.addEventListener("zayran-store-change", sync);
    return () => window.removeEventListener("zayran-store-change", sync);
  }, []);

  const creditUserBonus = (amount: number) => {
    setTodayBonus((t) => Number((t + amount).toFixed(2)));
    setTotalBonus((t) => Number((t + amount).toFixed(2)));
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
      setGiftMsg("Please enter a valid redemption code.");
      return;
    }
    const store = loadZayranStore();
    if (!store.promotions.gifts.enabled) {
      setGiftError(true);
      setGiftMsg("Gift redemptions are currently paused.");
      return;
    }
    const found = store.promotions.gifts.codes.find((c) => c.code.toUpperCase() === clean);
    if (!found || !found.active || found.usedCount >= found.maxUses) {
      setGiftError(true);
      setGiftMsg("Invalid, expired, or exhausted gift code.");
      return;
    }
    saveZayranStore({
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
    });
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
    setWheelWinMsg(`Won ${picked.label} (+₹${picked.amount} ZC credited)!`);
  };

  const shortcuts: {
    id: Exclude<ActivityModalKey, null | "gifts" | "attendance" | "bonusDetails">;
    label: string;
    img: string;
    dot?: boolean;
  }[] = [
    { id: "activityAward", label: "Activity Award", img: "/daman/activity/reward.png" },
    { id: "invitationBonus", label: "Invitation bonus", img: "/daman/activity/invite-bonus.png" },
    { id: "bettingRebate", label: "Betting rebate", img: "/daman/activity/rebate.png" },
    { id: "superJackpot", label: "Super Jackpot", img: "/daman/activity/jackpot.png" },
    { id: "inviteWheel", label: "Invite Wheel", img: "/daman/activity/invite-wheel.png", dot: true },
  ];

  const todayRewardPreview =
    promos.attendanceBonus.days.find((d) => d.day === attendanceDay)?.reward ?? 250;

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-4">
      {/* Top coral navbar */}
      <header className="sticky top-0 z-[101] h-[49px] daman-gradient flex items-center justify-center">
        <BrandLogo variant="white" size="md" />
      </header>

      {/* Coral bonus banner */}
      <section className="daman-gradient px-4 pt-3 pb-5 text-white text-center space-y-3.5">
        <div className="grid grid-cols-2 divide-x divide-white/60">
          <div>
            <div className="text-[12.5px] opacity-95">Today&apos;s bonus</div>
            <div className="text-[20px] font-bold tabular-nums mt-0.5">
              ₹{todayBonus.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-[12.5px] opacity-95">Total bonus</div>
            <div className="text-[20px] font-bold tabular-nums mt-0.5">
              ₹{totalBonus.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveModal("bonusDetails")}
          className="w-[150px] h-[38px] rounded-full bg-white text-[#f95959] border border-[#f95959] text-[14.5px] font-semibold shadow-sm active:scale-95 transition"
        >
          Bonus details
        </button>
      </section>

      <div className="px-3 py-3.5 space-y-4">
        {/* 4-column Quick Icon Grid */}
        <div className="grid grid-cols-4 gap-x-2 gap-y-4 text-center">
          {shortcuts.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveModal(s.id)}
              className="flex flex-col items-center gap-1.5 relative active:scale-95 transition"
            >
              <div className="relative w-[44px] h-[44px] rounded-[11px] overflow-hidden shadow-sm bg-white flex items-center justify-center">
                <img src={s.img} alt={s.label} className="w-full h-full object-contain" />
                {s.dot && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#fa5b5b] ring-2 ring-white" />
                )}
              </div>
              <span className="text-[11.5px] text-[#768096] leading-tight px-0.5">{s.label}</span>
            </button>
          ))}
        </div>

        {/* 2-Column Feature Cards: Gifts & Attendance bonus */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setGiftMsg("");
              setGiftError(false);
              setActiveModal("gifts");
            }}
            className="bg-white rounded-[8px] overflow-hidden shadow-[0_2px_8px_rgba(30,38,55,0.06)] text-left flex flex-col active:scale-[0.98] transition"
          >
            <img
              src="/daman/activity/gifts-banner.png"
              alt="Gifts"
              className="w-full h-[106px] object-cover"
            />
            <div className="p-2.5 space-y-1">
              <div className="text-[13.5px] font-bold text-[#1e2637]">Gifts</div>
              <p className="text-[11px] text-[#768096] leading-snug">
                Enter the redemption code to receive gift rewards
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setAttendanceMsg("");
              setActiveModal("attendance");
            }}
            className="bg-white rounded-[8px] overflow-hidden shadow-[0_2px_8px_rgba(30,38,55,0.06)] text-left flex flex-col active:scale-[0.98] transition"
          >
            <img
              src="/daman/activity/attendance-banner.png"
              alt="Attendance bonus"
              className="w-full h-[106px] object-cover"
            />
            <div className="p-2.5 space-y-1">
              <div className="text-[13.5px] font-bold text-[#1e2637]">Attendance bonus</div>
              <p className="text-[11px] text-[#768096] leading-snug">
                The more consecutive days you sign in, the higher the reward will be.
              </p>
            </div>
          </button>
        </div>

        {/* Vertical Event Banner Feed (7 downloaded banners) */}
        <div className="space-y-3.5">
          {EVENT_BANNERS.map((banner, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveModal(banner.modal)}
              className="w-full bg-white rounded-[11px] overflow-hidden shadow-[0_2px_10px_rgba(30,38,55,0.07)] text-left block active:scale-[0.99] transition"
            >
              <img
                src={banner.img}
                alt={banner.title}
                className="w-full h-[139px] object-cover"
                loading={idx < 2 ? "eager" : "lazy"}
              />
              <div className="px-3 py-2.5 text-[15px] font-semibold text-[#1e2637]">
                {banner.title}
              </div>
            </button>
          ))}
          <div className="text-center text-[12px] text-[#768096] py-2">No more</div>
        </div>
      </div>

      {/* Modals */}
      {activeModal && (
        <div
          className="fixed inset-0 z-[480] bg-black/55 flex items-center justify-center p-4"
          onClick={() => {
            setActiveModal(null);
            setWheelWinMsg("");
          }}
        >
          <div
            className="w-full max-w-[340px] bg-white rounded-[14px] overflow-hidden shadow-2xl animate-popup-zoom max-h-[82vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[46px] daman-gradient px-4 flex items-center justify-between text-white shrink-0">
              <span className="text-[15.5px] font-bold">
                {activeModal === "bonusDetails"
                  ? "Bonus Details"
                  : activeModal === "gifts"
                  ? "Gift Redemption"
                  : activeModal === "attendance"
                  ? "Attendance Bonus"
                  : promos[activeModal].title}
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  setWheelWinMsg("");
                }}
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 text-[13px] text-[#1e2637]">
              {activeModal === "bonusDetails" && (
                <div className="space-y-2.5">
                  <div className="bg-[#f7f8ff] rounded-[10px] p-3 flex justify-between">
                    <span className="text-[#768096]">Today&apos;s Bonus</span>
                    <span className="font-bold text-[#f95959] tabular-nums">
                      ₹{todayBonus.toFixed(2)}
                    </span>
                  </div>
                  <div className="bg-[#f7f8ff] rounded-[10px] p-3 flex justify-between">
                    <span className="text-[#768096]">Cumulative Total Bonus</span>
                    <span className="font-bold text-[#18b660] tabular-nums">
                      ₹{totalBonus.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#768096]">
                    Bonuses include attendance check-ins, gift redemptions, betting rebates, super
                    jackpots, and invitation wheel rewards.
                  </p>
                </div>
              )}

              {activeModal === "gifts" && (
                <div className="space-y-3">
                  <p className="text-[12px] text-[#768096]">
                    Enter your gift redemption code below to receive rewards directly in your
                    wallet.
                  </p>
                  <input
                    type="text"
                    value={giftCode}
                    onChange={(e) => setGiftCode(e.target.value)}
                    placeholder="Please enter gift code"
                    className="w-full h-[42px] px-3.5 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1] text-[13.5px] uppercase outline-none focus:border-[#f95959]"
                  />
                  <button
                    type="button"
                    onClick={handleGiftRedeem}
                    className="w-full h-[40px] rounded-full daman-gradient text-white font-bold text-[14px]"
                  >
                    Receive
                  </button>
                  {giftMsg && (
                    <div
                      className={`text-[12px] font-semibold text-center ${
                        giftError ? "text-[#fb5b5b]" : "text-[#18b660]"
                      }`}
                    >
                      {giftMsg}
                    </div>
                  )}
                </div>
              )}

              {activeModal === "attendance" && (
                <div className="space-y-3">
                  <p className="text-[12px] text-[#768096]">
                    Consecutive check-in Day <strong className="text-[#1e2637]">{attendanceDay}</strong>{" "}
                    reward: <strong className="text-[#feaa57]">+₹{todayRewardPreview}.00</strong>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    {BDG_ATTENDANCE_TIERS.map((d) => (
                      <div
                        key={d.day}
                        className={`rounded-[8px] p-2 border ${
                          d.day === attendanceDay
                            ? "bg-[#fff4f3] border-[#f95959] text-[#f95959]"
                            : "bg-[#f7f8ff] border-[#eef0f6] text-[#768096]"
                        }`}
                      >
                        <div className="text-[10px]">Day {d.day}</div>
                        <div className="text-[12px] font-bold">₹{d.reward.toLocaleString("en-IN")}</div>
                        <div className="text-[9px] opacity-80">₹{d.accumulated.toLocaleString("en-IN")}+</div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={claimedToday}
                    onClick={handleCheckIn}
                    className="w-full h-[40px] rounded-full daman-gradient text-white font-bold text-[14px] disabled:opacity-50"
                  >
                    {claimedToday ? "Already Checked In Today" : "Attendance Check-In"}
                  </button>
                  {attendanceMsg && (
                    <div className="text-[12px] font-semibold text-[#18b660] text-center">
                      {attendanceMsg}
                    </div>
                  )}
                </div>
              )}

              {activeModal === "activityAward" && (
                <div className="space-y-2">
                  {promos.activityAward.tiers.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-[10px] bg-[#f7f8ff] flex items-center justify-between"
                    >
                      <div>
                        <div className="font-semibold text-[#1e2637]">{t.label}</div>
                        <div className="text-[11px] text-[#768096]">
                          Target: ₹{t.targetWager.toLocaleString("en-IN")}
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full daman-gradient text-white text-[12px] font-bold">
                        +₹{t.reward}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeModal === "invitationBonus" && (
                <div className="space-y-2">
                  <div className="p-2.5 rounded-[10px] bg-[#fff4f3] text-[#f95959] text-[12px] font-semibold text-center">
                    L1: {promos.invitationBonus.level1CommissionPct}% • L2:{" "}
                    {promos.invitationBonus.level2CommissionPct}% • L3:{" "}
                    {promos.invitationBonus.level3CommissionPct}% · Min ₹300 deposit per invitee
                  </div>
                  {BDG_INVITATION_BONUS_TIERS.map((t) => (
                    <div
                      key={t.id}
                      className="p-2.5 rounded-[10px] bg-[#f7f8ff] flex items-center justify-between"
                    >
                      <span className="font-medium text-[12px]">
                        {t.label}: {t.invitees.toLocaleString("en-IN")} invitees
                      </span>
                      <span className="font-bold text-[#18b660]">
                        +₹{t.reward.toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeModal === "bettingRebate" && (
                <div className="space-y-2">
                  {promos.bettingRebate.rates.map((r) => (
                    <div
                      key={r.category}
                      className="p-3 rounded-[10px] bg-[#f7f8ff] flex items-center justify-between"
                    >
                      <span className="font-medium">{r.category}</span>
                      <span className="font-bold text-[#18b660]">{r.ratePct}%</span>
                    </div>
                  ))}
                </div>
              )}

              {activeModal === "superJackpot" && (
                <div className="space-y-2">
                  <div className="p-3.5 rounded-[10px] daman-gradient text-white text-center">
                    <div className="text-[11px] opacity-90">Live Super Jackpot Pool</div>
                    <div className="text-[22px] font-black tabular-nums">
                      ₹{promos.superJackpot.poolDisplayAmount.toLocaleString("en-IN")}
                    </div>
                  </div>
                  {promos.superJackpot.tiers.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-[10px] bg-[#f7f8ff] flex items-center justify-between"
                    >
                      <span className="font-medium">Hit {t.minMultiplier}x+ Multiplier</span>
                      <span className="font-bold text-[#c86eff]">+₹{t.reward}</span>
                    </div>
                  ))}
                  <div className="pt-2 overflow-x-auto">
                    <table className="w-full text-left text-[10px]">
                      <thead>
                        <tr className="border-b border-[#e1e1e1] text-[#768096]">
                          <th className="py-1">Bet</th>
                          <th className="py-1">20X</th>
                          <th className="py-1">30X</th>
                          <th className="py-1">40X</th>
                          <th className="py-1 text-right">60X+</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0f2f7]">
                        {BDG_JACKPOT_TABLE.map((row) => (
                          <tr key={row.betRange}>
                            <td className="py-1.5 font-semibold">{row.betRange}</td>
                            <td className="py-1.5">{row.m20}</td>
                            <td className="py-1.5">{row.m30}</td>
                            <td className="py-1.5">{row.m40}</td>
                            <td className="py-1.5 text-right text-[#f95959] font-bold">{row.m60}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeModal === "inviteWheel" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    {promos.inviteWheel.segments.map((seg) => (
                      <div
                        key={seg.id}
                        className="p-2.5 rounded-[10px] bg-[#f7f8ff] flex items-center justify-between"
                      >
                        <span className="font-semibold text-[12px]">{seg.label}</span>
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
                    className="w-full h-[40px] rounded-full daman-gradient text-white font-bold text-[14px]"
                  >
                    Spin Invite Wheel
                  </button>
                  {wheelWinMsg && (
                    <div className="text-center text-[12.5px] font-bold text-[#18b660]">
                      {wheelWinMsg}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
