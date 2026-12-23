"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { getSessionUser, loadZayranStore, saveZayranStore } from "@/lib/zayran-store";

type DialogKind =
  | "firstDeposit"
  | "mysteryBonus"
  | "creatorProgram"
  | "rechargeBonus"
  | "inviteReward";

const DEFAULT_TIERS = [
  { deposit: 1000000, bonus: 5888 },
  { deposit: 500000, bonus: 3888 },
  { deposit: 100000, bonus: 800 },
  { deposit: 50000, bonus: 500 },
  { deposit: 10000, bonus: 200 },
  { deposit: 5000, bonus: 100 },
  { deposit: 200, bonus: 10 },
];

const TODAY_KEY = () => {
  const d = new Date();
  return `zayran_popup_hide_${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

function routeToMenu(pathname: string): "home" | "activity" | "promotion" | "account" | null {
  if (pathname === "/") return "home";
  if (pathname === "/activity" || pathname === "/rewards") return "activity";
  if (pathname === "/promotion" || pathname === "/referrals") return "promotion";
  if (pathname === "/main" || pathname === "/profile") return "account";
  return null;
}

export function PopupQueue() {
  const pathname = usePathname();
  const [queue, setQueue] = useState<DialogKind[]>([]);
  const [noRemind, setNoRemind] = useState(false);
  const [claimedMsg, setClaimedMsg] = useState("");
  const [tiers, setTiers] = useState(DEFAULT_TIERS);
  const [depositTitle, setDepositTitle] = useState("Extra first deposit bonus");
  const [depositSub, setDepositSub] = useState("Each account can only receive rewards once");
  const lastMenuRef = useRef<string | null>(null);
  const rewardShownRef = useRef(false);

  // Listen for manual announcement trigger from Home/Account/Activity
  useEffect(() => {
    const openAnnouncements = () => {
      setQueue(["mysteryBonus", "creatorProgram", "rechargeBonus"]);
    };
    const openFirstDeposit = () => {
      setQueue(["firstDeposit"]);
    };
    const openInviteReward = () => {
      setClaimedMsg("");
      setQueue(["inviteReward"]);
    };
    window.addEventListener("zayran-open-announcements", openAnnouncements);
    window.addEventListener("zayran-open-first-deposit", openFirstDeposit);
    window.addEventListener("zayran-open-invite-reward", openInviteReward);
    return () => {
      window.removeEventListener("zayran-open-announcements", openAnnouncements);
      window.removeEventListener("zayran-open-first-deposit", openFirstDeposit);
      window.removeEventListener("zayran-open-invite-reward", openInviteReward);
    };
  }, []);

  // Load tiers from store if customized by admin
  useEffect(() => {
    try {
      const store = loadZayranStore();
      if (store.popup?.tiers && store.popup.tiers.length > 0) {
        // Keep Daman's 7 default tiers unless user explicitly customized them
        const isOld4Defaults =
          store.popup.tiers.length === 4 &&
          store.popup.tiers[0]?.deposit === 200 &&
          store.popup.tiers[3]?.deposit === 5000;
        if (!isOld4Defaults) {
          setTiers(store.popup.tiers);
        }
      }
      if (store.popup?.title && store.popup.title !== "Extra First Deposit Bonus") {
        setDepositTitle(store.popup.title);
      }
      if (store.popup?.subtitle && !store.popup.subtitle.includes("sandbox")) {
        // Keep crisp Daman subtitle unless edited
        setDepositSub("Each account can only receive rewards once");
      }
    } catch {
      // ignore
    }
  }, []);

  // Trigger popups on initial entry & whenever switching main bottom menus
  useEffect(() => {
    const menu = routeToMenu(pathname);
    if (!menu) return;

    const isInitial = lastMenuRef.current === null;
    if (lastMenuRef.current === menu) return;
    lastMenuRef.current = menu;

    let hiddenToday = false;
    try {
      hiddenToday = localStorage.getItem(TODAY_KEY()) === "1";
    } catch {
      hiddenToday = false;
    }

    if (hiddenToday) return;

    if (isInitial) {
      if (menu === "home") {
        setQueue(["firstDeposit", "mysteryBonus"]);
      } else if (menu === "activity") {
        setQueue(["mysteryBonus", "firstDeposit"]);
      } else if (menu === "promotion") {
        setQueue(["inviteReward", "firstDeposit"]);
      } else {
        setQueue(["firstDeposit", "rechargeBonus"]);
      }
      return;
    }

    // Menu change popups matching Daman behavior
    if (menu === "home") {
      setQueue(["firstDeposit"]);
    } else if (menu === "activity") {
      setQueue(["mysteryBonus", "creatorProgram"]);
    } else if (menu === "promotion") {
      if (!rewardShownRef.current) {
        rewardShownRef.current = true;
        setClaimedMsg("");
        setQueue(["inviteReward", "firstDeposit"]);
      } else {
        setQueue(["firstDeposit"]);
      }
    } else if (menu === "account") {
      setQueue(["rechargeBonus", "firstDeposit"]);
    }
  }, [pathname]);

  const current = queue[0] ?? null;

  const persistNoRemind = useCallback(() => {
    if (noRemind) {
      try {
        localStorage.setItem(TODAY_KEY(), "1");
      } catch {
        // ignore
      }
    }
  }, [noRemind]);

  const dismissCurrent = useCallback(() => {
    if (current === "firstDeposit" && noRemind) {
      persistNoRemind();
      setQueue([]);
      return;
    }
    setClaimedMsg("");
    setQueue((prev) => prev.slice(1));
  }, [current, noRemind, persistNoRemind]);

  const handleReceiveInviteReward = () => {
    try {
      const user = getSessionUser();
      if (user) {
        const store = loadZayranStore();
        saveZayranStore({
          ...store,
          users: store.users.map((u) =>
            u.id === user.id ? { ...u, balance: Number((u.balance + 0.05).toFixed(2)) } : u
          ),
        });
      }
    } catch {
      // ignore
    }
    setClaimedMsg("Received ₹0.05!");
    setTimeout(() => {
      dismissCurrent();
    }, 650);
  };

  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-[450] bg-black/55 flex items-center justify-center p-4"
      onClick={dismissCurrent}
    >
      {/* 1. Extra first deposit bonus (Exact clone of uploaded Image 6) */}
      {current === "firstDeposit" && (
        <div
          className="relative w-full max-w-[330px] animate-popup-zoom"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-white rounded-[12px] overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="bg-[#f6f6f6] px-4 py-3.5 text-center border-b border-[#eceef4]">
              <h2 className="text-[15.5px] font-semibold text-[#1e2637]">{depositTitle}</h2>
              <p className="text-[11.5px] text-[#768096] mt-1">{depositSub}</p>
            </div>

            {/* Scrollable Tier List */}
            <div className="max-h-[310px] overflow-y-auto px-3 py-2.5 space-y-2.5 bg-white">
              {tiers.map((t, idx) => (
                <div
                  key={`${t.deposit}-${idx}`}
                  className="bg-[#f6f6f6] rounded-[10px] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-[13.5px]">
                    <span className="text-[#1e2637] font-medium">
                      First deposit{" "}
                      <span className="text-[#feaa57] font-semibold tabular-nums">
                        {t.deposit}
                      </span>
                    </span>
                    <span className="text-[#feaa57] font-semibold tabular-nums whitespace-nowrap">
                      + ₹{t.bonus.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#768096] leading-snug">
                    Deposit {t.deposit} for the first time and you will receive {t.bonus} bonus
                  </p>
                  <div className="flex items-center justify-between gap-3 pt-0.5">
                    <div className="flex-1 h-[16px] rounded-full bg-[#e8eaf3] overflow-hidden relative flex items-center justify-center">
                      <span className="text-[10.5px] text-[#1e2637] font-medium tabular-nums relative z-10">
                        0/{t.deposit}
                      </span>
                    </div>
                    <Link
                      href="/wallet?tab=deposit"
                      onClick={() => {
                        persistNoRemind();
                        setQueue([]);
                      }}
                      className="min-w-[72px] h-[25px] rounded-[6px] border border-[#feaa57] text-[#feaa57] text-[12px] font-medium flex items-center justify-center bg-white hover:bg-[#fff8ef] transition"
                    >
                      Deposit
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="bg-[#f6f6f6] px-3.5 py-2.5 flex items-center justify-between gap-2 border-t border-[#eceef4]">
              <button
                type="button"
                onClick={() => setNoRemind((v) => !v)}
                className="flex items-center gap-2 text-[12px] text-[#768096]"
              >
                <span
                  className={`w-[18px] h-[18px] rounded-full border flex items-center justify-center transition ${
                    noRemind
                      ? "bg-[#f95959] border-[#f95959] text-white"
                      : "border-[#b6bcc8] bg-white"
                  }`}
                >
                  {noRemind && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span>No more reminders today</span>
              </button>

              <Link
                href="/activity"
                onClick={() => {
                  persistNoRemind();
                  setQueue([]);
                }}
                className="w-[96px] h-[28px] rounded-full daman-gradient text-white text-[12.5px] font-bold flex items-center justify-center shadow-sm"
              >
                Activity
              </Link>
            </div>
          </div>

          {/* Bottom Centered X Close Button */}
          <button
            type="button"
            onClick={dismissCurrent}
            className="absolute -bottom-[42px] left-1/2 -translate-x-1/2 w-[32px] h-[32px] flex items-center justify-center active:scale-90 transition"
            aria-label="Close popup"
          >
            <img src="/daman/ui/close.png" alt="Close" className="w-full h-full object-contain" />
          </button>
        </div>
      )}

      {/* 2. Weekly Mystery Bonus Announcement */}
      {current === "mysteryBonus" && (
        <div
          className="relative w-full max-w-[330px] bg-white rounded-[10px] overflow-hidden shadow-2xl animate-popup-zoom"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="h-[46px] daman-gradient flex items-center justify-center text-white text-[16px] font-bold">
            Weekly Mystery Bonus
          </div>
          <div className="p-3.5 space-y-3">
            <div
              className="rounded-[12px] p-4 text-white text-center space-y-2.5 shadow-inner"
              style={{
                background: "linear-gradient(145deg, #6d087d 0%, #c20b68 48%, #ff543d 100%)",
              }}
            >
              <span className="inline-block px-3 py-0.5 rounded-full bg-white/20 text-[10.5px] font-bold tracking-wider uppercase">
                Weekly Event
              </span>
              <div className="text-[28px] font-black tracking-tight leading-none drop-shadow">
                UP TO ₹8,888
              </div>
              <p className="text-[11.5px] text-white/90">
                Stay active all week on ZayranClub to unlock surprise mystery rewards!
              </p>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1 text-[10px] font-bold">
                <span className="px-2.5 py-1 rounded-full bg-white/18">DAILY RANDOM REWARDS</span>
                <span className="px-2.5 py-1 rounded-full bg-white/18">
                  1 GUARANTEED WIN EVERY WEEK
                </span>
                <span className="px-2 py-1 rounded-full bg-[#18b660]">✓</span>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissCurrent}
              className="w-[82%] mx-auto h-[38px] rounded-full daman-gradient text-white text-[14.5px] font-bold flex items-center justify-center shadow"
            >
              Confirm
            </button>
          </div>
        </div>
      )}

      {/* 3. Creator Rewards Announcement */}
      {current === "creatorProgram" && (
        <div
          className="relative w-full max-w-[330px] bg-white rounded-[10px] overflow-hidden shadow-2xl animate-popup-zoom"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="h-[46px] daman-gradient flex items-center justify-center text-white text-[16px] font-bold">
            Zayran Creator Rewards
          </div>
          <div className="p-3.5 space-y-3">
            <div
              className="rounded-[12px] p-4 text-white text-center space-y-2.5"
              style={{
                background: "linear-gradient(135deg, #ff5b63 0%, #ff7f6b 48%, #ffb158 100%)",
              }}
            >
              <span className="inline-block px-3 py-0.5 rounded-full bg-white/25 text-[10.5px] font-bold uppercase tracking-wider">
                Creator Program
              </span>
              <div className="text-[20px] font-black leading-tight drop-shadow">
                Create. Share. Get Rewarded.
              </div>
              <div className="flex justify-center gap-1.5 text-[10.5px] font-bold">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20">YouTube</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/20">Shorts</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/20">Reels</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] pt-1">
                <div className="bg-white/15 rounded-lg p-1.5 font-semibold">1. Create Video</div>
                <div className="bg-white/15 rounded-lg p-1.5 font-semibold">2. Share Link</div>
                <div className="bg-white/15 rounded-lg p-1.5 font-semibold">3. Earn Bonus</div>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissCurrent}
              className="w-[82%] mx-auto h-[38px] rounded-full daman-gradient text-white text-[14.5px] font-bold flex items-center justify-center shadow"
            >
              Confirm
            </button>
          </div>
        </div>
      )}

      {/* 4. 3% Recharge Bonus Announcement */}
      {current === "rechargeBonus" && (
        <div
          className="relative w-full max-w-[330px] bg-white rounded-[10px] overflow-hidden shadow-2xl animate-popup-zoom"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="h-[46px] daman-gradient flex items-center justify-center text-white text-[16px] font-bold">
            3% Recharge Bonus
          </div>
          <div className="p-3.5 space-y-3">
            <div
              className="rounded-[12px] p-4 text-white text-center space-y-2.5"
              style={{
                background: "linear-gradient(145deg, #8b0008 0%, #c90018 48%, #ff5d31 100%)",
              }}
            >
              <span className="inline-block px-3 py-0.5 rounded-full bg-amber-300 text-[#7d0006] text-[10.5px] font-extrabold uppercase tracking-wider">
                Special Offer
              </span>
              <div className="text-[26px] font-black drop-shadow">3% Recharge Bonus</div>
              <div className="flex flex-wrap justify-center gap-1.5 text-[10px] font-bold">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20">INSTANT CREDIT</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/20">MORE REWARDS</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/20">SAFE &amp; SECURE</span>
              </div>
              <Link
                href="/wallet?tab=deposit"
                onClick={() => setQueue([])}
                className="inline-block mt-1 px-5 py-1.5 rounded-full bg-amber-300 text-[#7d0006] text-[11.5px] font-extrabold shadow"
              >
                RECHARGE NOW
              </Link>
            </div>
            <button
              type="button"
              onClick={dismissCurrent}
              className="w-[82%] mx-auto h-[38px] rounded-full daman-gradient text-white text-[14.5px] font-bold flex items-center justify-center shadow"
            >
              Confirm
            </button>
          </div>
        </div>
      )}

      {/* 5. Marvelous Invitation Reward Settlement Dialog */}
      {current === "inviteReward" && (
        <div
          className="relative w-full max-w-[310px] bg-white rounded-[14px] px-5 pt-14 pb-5 text-center shadow-2xl animate-popup-zoom"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src="/daman/ui/succeed.png"
            alt="Success"
            className="w-[150px] h-[86px] object-contain absolute -top-[34px] left-1/2 -translate-x-1/2"
          />
          <h3 className="text-[19px] font-bold text-[#1e2637]">Marvelous</h3>
          <p className="text-[12.5px] text-[#768096] mt-2">
            Your invitation reward has been settled
          </p>
          <div className="mt-3 text-[15px] font-semibold text-[#1e2637]">
            Commission <span className="text-[#feaa57] font-bold tabular-nums">₹0.05</span>
          </div>
          {claimedMsg && (
            <div className="text-[12px] text-[#18b660] font-bold mt-2">{claimedMsg}</div>
          )}
          <button
            type="button"
            onClick={handleReceiveInviteReward}
            className="mt-5 w-full h-[40px] rounded-full daman-gradient text-white text-[15px] font-bold shadow"
          >
            Receive
          </button>
        </div>
      )}
    </div>
  );
}
