"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Gift, Trophy, CalendarCheck, Sparkles } from "lucide-react";
import {
  getSessionUser,
  loadZayranStore,
  saveZayranStore,
  type ZayranStoreState,
  type ZayranUser,
} from "@/lib/zayran-store";
import {
  BDG_ATTENDANCE_RULES,
  BDG_ATTENDANCE_TIERS,
  BDG_INVITATION_BONUS_RULES,
  BDG_INVITATION_BONUS_TIERS,
  BDG_JACKPOT_RULES,
  BDG_JACKPOT_TABLE,
  BDG_WEEKLY_PASS_RULES,
  BDG_WINNING_STARS,
  computeUserReferralSummary,
  computeUserVipInfo,
  getUserExt,
  loadBdgExt,
  updateUserExt,
  type BdgExtStore,
} from "@/lib/bdg-referral";
import { SubPageHeader } from "./SubPageHeader";

function useActivityData() {
  const [store, setStore] = useState<ZayranStoreState | null>(null);
  const [ext, setExt] = useState<BdgExtStore | null>(null);
  const [user, setUser] = useState<ZayranUser | null>(null);

  useEffect(() => {
    const sync = () => {
      try {
        setStore(loadZayranStore());
        setExt(loadBdgExt());
        setUser(getSessionUser());
      } catch {
        // ignore
      }
    };
    sync();
    window.addEventListener("zayran-auth-change", sync);
    window.addEventListener("zayran-store-change", sync);
    window.addEventListener("zayran-bdg-ext-change", sync);
    return () => {
      window.removeEventListener("zayran-auth-change", sync);
      window.removeEventListener("zayran-store-change", sync);
      window.removeEventListener("zayran-bdg-ext-change", sync);
    };
  }, []);

  const userExt = ext ? getUserExt(ext, user?.id) : null;
  const referralSummary = useMemo(
    () =>
      store
        ? computeUserReferralSummary(store, user)
        : computeUserReferralSummary({ users: [], deposits: [] } as unknown as ZayranStoreState, null),
    [store, user]
  );

  const creditWallet = (amount: number) => {
    if (!user || !store) return;
    saveZayranStore({
      ...store,
      users: store.users.map((u) =>
        u.id === user.id ? { ...u, balance: Number((u.balance + amount).toFixed(2)) } : u
      ),
    });
  };

  return { store, ext, user, userExt, referralSummary, creditWallet };
}

/* ---------- 1. BONUS DETAILS (/activity/bonus) ---------- */
export function BonusDetailsView() {
  const { userExt } = useActivityData();
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "COMPLETED" | "EXPIRED">("ALL");
  const [date, setDate] = useState("");

  const list = useMemo(() => {
    const tx = (userExt?.transactions || []).filter((t) =>
      ["INVITATION_BONUS", "ATTENDANCE_BONUS", "WEEKLY_PASS", "REBATE", "GIFT", "JACKPOT", "VIP_REWARD"].includes(t.type)
    );
    return tx.filter((t) => {
      if (filter !== "ALL" && t.status !== filter) return false;
      if (date && !t.createdAt.startsWith(date)) return false;
      return true;
    });
  }, [userExt, filter, date]);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Bonus details" backHref="/activity" />
      <div className="p-3 space-y-3">
        <div className="bg-white rounded-[10px] p-3 grid grid-cols-2 gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="h-[38px] px-2.5 rounded-[8px] bg-[#f7f8ff] border border-[#eef0f6] text-[12.5px]"
          >
            <option value="ALL">All</option>
            <option value="PENDING">To be collected</option>
            <option value="COMPLETED">Received</option>
            <option value="EXPIRED">Expired</option>
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-[38px] px-2.5 rounded-[8px] bg-[#f7f8ff] border border-[#eef0f6] text-[12.5px]"
          />
        </div>

        {list.length === 0 ? (
          <div className="py-14 text-center text-[13px] text-[#768096]">No bonus records yet.</div>
        ) : (
          <div className="space-y-2.5">
            {list.map((t) => (
              <div key={t.id} className="bg-white rounded-[10px] p-3.5 shadow-sm flex items-center justify-between text-[12.5px]">
                <div>
                  <div className="font-bold text-[#1e2637]">{t.title}</div>
                  <div className="text-[11px] text-[#768096]">{t.createdAt.replace("T", " ").slice(0, 19)}</div>
                </div>
                <div className="text-right">
                  <div className={`font-bold ${t.amount >= 0 ? "text-[#18b660]" : "text-[#f95959]"}`}>
                    {t.amount >= 0 ? "+" : ""}₹{t.amount.toFixed(2)}
                  </div>
                  <div className="text-[10.5px] text-[#768096]">{t.status}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 2. ACTIVITY AWARD & WEEKLY PASS (/activity/weekly-pass) ---------- */
export function WeeklyPassView() {
  const { store, ext, user, userExt, creditWallet } = useActivityData();
  const [tab, setTab] = useState<"passes" | "tasks" | "record" | "rules">("passes");
  const [msg, setMsg] = useState("");
  const [isErr, setIsErr] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const passes = ext?.weeklyPassTiers.filter((p) => p.enabled) || [];
  const activePass = userExt?.activeWeeklyPass || null;

  const buyPass = (tierId: string) => {
    setMsg("");
    setIsErr(false);
    if (!user || !store || !ext) {
      setIsErr(true);
      setMsg("Please log in first to purchase a Weekly Pass.");
      return;
    }
    if (activePass) {
      setIsErr(true);
      setMsg("You already have an active Weekly Pass.");
      return;
    }
    const tier = passes.find((p) => p.id === tierId);
    if (!tier) return;
    if (user.balance < tier.price) {
      setIsErr(true);
      setMsg(`Insufficient balance (need ₹${tier.price.toLocaleString("en-IN")}).`);
      return;
    }

    saveZayranStore({
      ...store,
      users: store.users.map((u) =>
        u.id === user.id
          ? { ...u, balance: Number((u.balance - tier.price + tier.instantCashback).toFixed(2)) }
          : u
      ),
    });

    updateUserExt(
      user.id,
      (prev) => ({
        ...prev,
        activeWeeklyPass: {
          tierId: tier.id,
          name: tier.name,
          price: tier.price,
          dailyReward: tier.dailyReward,
          days: tier.days,
          purchasedAt: new Date().toISOString(),
          claimedDates: [],
        },
        weeklyPassHistory: [
          {
            id: `wp-${Date.now()}`,
            label: `Activated ${tier.name} (Instant cashback ₹${tier.instantCashback})`,
            amount: tier.instantCashback,
            createdAt: new Date().toISOString(),
          },
          ...prev.weeklyPassHistory,
        ],
        transactions: [
          {
            id: `tx-${Date.now()}`,
            userId: user.id,
            uid: user.uid,
            type: "WEEKLY_PASS",
            title: `${tier.name} Instant Cashback`,
            amount: tier.instantCashback,
            status: "COMPLETED",
            createdAt: new Date().toISOString(),
          },
          ...prev.transactions,
        ],
      }),
      {
        userId: user.id,
        uid: user.uid,
        displayName: user.displayName,
        kind: "WEEKLY_PASS",
        label: `Bought ${tier.name}`,
        amount: tier.price,
      }
    );

    setMsg(`${tier.name} activated! +₹${tier.instantCashback} instant cashback credited.`);
  };

  const claimDailyPass = () => {
    setMsg("");
    setIsErr(false);
    if (!user || !activePass) return;
    if (activePass.claimedDates.includes(today)) {
      setIsErr(true);
      setMsg("Today's Weekly Pass reward already claimed.");
      return;
    }
    if (activePass.claimedDates.length >= activePass.days) {
      setIsErr(true);
      setMsg("Weekly Pass completed all 7 days!");
      return;
    }

    creditWallet(activePass.dailyReward);
    updateUserExt(
      user.id,
      (prev) => {
        if (!prev.activeWeeklyPass) return prev;
        const nextDates = [...prev.activeWeeklyPass.claimedDates, today];
        const done = nextDates.length >= prev.activeWeeklyPass.days;
        return {
          ...prev,
          activeWeeklyPass: done ? null : { ...prev.activeWeeklyPass, claimedDates: nextDates },
          weeklyPassHistory: [
            {
              id: `wpd-${Date.now()}`,
              label: `Daily Rebate Day ${nextDates.length}/${activePass.days}`,
              amount: activePass.dailyReward,
              createdAt: new Date().toISOString(),
            },
            ...prev.weeklyPassHistory,
          ],
          transactions: [
            {
              id: `tx-${Date.now()}`,
              userId: user.id,
              uid: user.uid,
              type: "WEEKLY_PASS",
              title: `Weekly Pass Daily Rebate (Day ${nextDates.length})`,
              amount: activePass.dailyReward,
              status: "COMPLETED",
              createdAt: new Date().toISOString(),
            },
            ...prev.transactions,
          ],
        };
      },
      {
        userId: user.id,
        uid: user.uid,
        displayName: user.displayName,
        kind: "WEEKLY_PASS",
        label: `Claimed Daily Pass Rebate`,
        amount: activePass.dailyReward,
      }
    );
    setMsg(`Claimed +₹${activePass.dailyReward} daily pass rebate!`);
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Activity Award" backHref="/activity" />
      <div className="grid grid-cols-4 bg-white border-b border-[#eef0f6] text-[12px]">
        {(
          [
            { id: "passes", label: "Weekly Pass" },
            { id: "tasks", label: "Daily Tasks" },
            { id: "record", label: "Record" },
            { id: "rules", label: "Rule" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`py-3 font-medium border-b-2 ${
              tab === t.id ? "border-[#f95959] text-[#f95959] font-bold" : "border-transparent text-[#768096]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-3 space-y-3">
        {msg && (
          <div
            className={`p-3 rounded-[10px] text-[12px] font-semibold text-center ${
              isErr ? "bg-[#fff1f1] text-[#fb5b5b]" : "bg-[#ecfdf3] text-[#18b660]"
            }`}
          >
            {msg}
          </div>
        )}

        {tab === "passes" && (
          <>
            {activePass && (
              <div className="bg-gradient-to-r from-[#f95959] to-[#ff9a8e] rounded-[14px] p-4 text-white space-y-2 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[15px]">{activePass.name} (Active)</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/25 text-[11px] font-bold">
                    {activePass.claimedDates.length}/{activePass.days} Days
                  </span>
                </div>
                <p className="text-[12px] opacity-95">
                  Daily Rebate: <strong>₹{activePass.dailyReward}</strong> × {activePass.days} Days
                </p>
                <button
                  type="button"
                  disabled={activePass.claimedDates.includes(today)}
                  onClick={claimDailyPass}
                  className="w-full h-[38px] rounded-full bg-white text-[#f95959] font-bold text-[13px] disabled:opacity-60"
                >
                  {activePass.claimedDates.includes(today)
                    ? "Today's Rebate Claimed"
                    : `Claim ₹${activePass.dailyReward} Daily Rebate`}
                </button>
              </div>
            )}

            {passes.map((p) => (
              <div key={p.id} className="bg-white rounded-[14px] p-4 shadow-sm space-y-3 border border-[#eef0f6]">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[16px] font-bold text-[#1e2637]">{p.name}</div>
                    <div className="text-[11px] text-[#768096] line-through">
                      Original Price: ₹{p.originalPrice.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="text-[20px] font-black text-[#f95959]">
                    ₹{p.price.toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center text-[12px]">
                  <div className="p-2.5 rounded-[10px] bg-[#fff4f3]">
                    <div className="text-[10.5px] text-[#768096]">Instant Cashback</div>
                    <div className="font-bold text-[#f95959]">₹{p.instantCashback.toLocaleString("en-IN")}</div>
                  </div>
                  <div className="p-2.5 rounded-[10px] bg-[#ecfdf3]">
                    <div className="text-[10.5px] text-[#768096]">Daily Reward</div>
                    <div className="font-bold text-[#18b660]">₹{p.dailyReward} × {p.days} Day</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={Boolean(activePass)}
                  onClick={() => buyPass(p.id)}
                  className="w-full h-[40px] rounded-full daman-gradient text-white font-bold text-[13.5px] disabled:opacity-50"
                >
                  {activePass ? "Active Pass Running" : `Activate for ₹${p.price.toLocaleString("en-IN")}`}
                </button>
              </div>
            ))}
          </>
        )}

        {tab === "tasks" && (
          <div className="space-y-2.5">
            {(store?.promotions.activityAward.tiers || []).map((t) => (
              <div key={t.id} className="bg-white rounded-[12px] p-4 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-bold">{t.label}</div>
                  <div className="text-[11.5px] text-[#768096]">
                    Target wager: ₹{t.targetWager.toLocaleString("en-IN")}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full daman-gradient text-white text-[12px] font-bold">
                  +₹{t.reward}
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === "record" && (
          <div className="space-y-2">
            {(userExt?.weeklyPassHistory || []).length === 0 ? (
              <div className="py-12 text-center text-[13px] text-[#768096]">No collection records yet.</div>
            ) : (
              (userExt?.weeklyPassHistory || []).map((r) => (
                <div key={r.id} className="bg-white rounded-[10px] p-3.5 shadow-sm flex justify-between text-[12px]">
                  <div>
                    <div className="font-semibold">{r.label}</div>
                    <div className="text-[10.5px] text-[#768096]">{r.createdAt.replace("T", " ").slice(0, 19)}</div>
                  </div>
                  <span className="font-bold text-[#18b660]">+₹{r.amount}</span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "rules" && (
          <div className="bg-white rounded-[12px] p-4 space-y-2.5 text-[12.5px] text-[#51596c]">
            {BDG_WEEKLY_PASS_RULES.map((r, i) => (
              <div key={i} className="flex gap-2">
                <span className="font-bold text-[#f95959] shrink-0">0{i + 1}</span>
                <span>{r}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 3. INVITATION BONUS (/activity/invitation-bonus) ---------- */
export function InvitationBonusView() {
  const { user, userExt, referralSummary, creditWallet } = useActivityData();
  const [msg, setMsg] = useState("");

  const qualifiedCount = referralSummary.direct.depositCount;
  const registeredCount = referralSummary.direct.registers;
  const claimed = userExt?.claimedInviteBonusIds || [];

  const claimTier = (tierId: number, reward: number) => {
    if (!user || claimed.includes(tierId)) return;
    creditWallet(reward);
    updateUserExt(
      user.id,
      (prev) => ({
        ...prev,
        claimedInviteBonusIds: [...prev.claimedInviteBonusIds, tierId],
        inviteBonusRecords: [
          {
            id: `ibr-${Date.now()}`,
            tierId,
            amount: reward,
            status: "RECEIVED",
            createdAt: new Date().toISOString(),
          },
          ...prev.inviteBonusRecords,
        ],
        transactions: [
          {
            id: `tx-${Date.now()}`,
            userId: user.id,
            uid: user.uid,
            type: "INVITATION_BONUS",
            title: `Invitation Bonus Tier ${tierId}`,
            amount: reward,
            status: "COMPLETED",
            createdAt: new Date().toISOString(),
          },
          ...prev.transactions,
        ],
      }),
      {
        userId: user.id,
        uid: user.uid,
        displayName: user.displayName,
        kind: "INVITATION_BONUS",
        label: `Invitation Bonus ${tierId}`,
        amount: reward,
      }
    );
    setMsg(`Claimed Bonus ${tierId}: +₹${reward.toLocaleString("en-IN")}!`);
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Invitation bonus" backHref="/activity" />
      <section className="daman-gradient px-4 pt-4 pb-5 text-white space-y-1.5">
        <div className="text-[18px] font-bold">Invite friends and deposit</div>
        <p className="text-[12px] opacity-90">
          Both parties can receive rewards · Invite friends to register and recharge to receive rewards
        </p>
        <div className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-medium">
          Activity date: 2024-05-03 - 2099-05-03
        </div>
      </section>

      <div className="mx-3 -mt-3 bg-white rounded-[12px] p-3 grid grid-cols-2 gap-3 shadow-md text-center text-[12px]">
        <Link href="/activity/invitation-bonus/rules" className="py-2 rounded-[10px] bg-[#fff4f3] text-[#f95959] font-bold">
          Invitation reward rules
        </Link>
        <Link href="/activity/invitation-bonus/record" className="py-2 rounded-[10px] bg-[#f7f8ff] text-[#1e2637] font-bold">
          Invitation record
        </Link>
      </div>

      <div className="p-3 space-y-3">
        {msg && (
          <div className="p-2.5 rounded-[10px] bg-[#ecfdf3] text-[#18b660] text-[12px] font-bold text-center">
            {msg}
          </div>
        )}

        {BDG_INVITATION_BONUS_TIERS.map((tier) => {
          const isClaimed = claimed.includes(tier.id);
          const canClaim = !isClaimed && qualifiedCount >= tier.invitees;
          return (
            <div key={tier.id} className="bg-white rounded-[12px] overflow-hidden shadow-sm">
              <div className="px-3.5 py-2.5 bg-[#fff8f7] border-b border-[#f5e6e5] flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-bold">
                  <span className="px-2 py-0.5 rounded-full bg-[#18b660] text-white text-[11px]">
                    {tier.label}
                  </span>
                  <span className="text-[#768096] font-medium">{tier.invitees}</span>
                </span>
                <span className="text-[14px] font-bold text-[#feaa57]">
                  ₹{tier.reward.toLocaleString("en-IN")}.00
                </span>
              </div>
              <div className="p-3.5 space-y-2.5 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-[#768096]">Number of invitees</span>
                  <span className="font-semibold">{tier.invitees}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#768096]">Recharge per people</span>
                  <span className="font-semibold text-[#f95959]">₹{tier.minDeposit}.00</span>
                </div>
                <div className="grid grid-cols-2 divide-x divide-[#eef0f6] pt-1 text-center">
                  <div>
                    <div className="font-bold text-[#1e2637]">
                      {Math.min(registeredCount, tier.invitees)} / {tier.invitees}
                    </div>
                    <div className="text-[10.5px] text-[#768096]">Number of invitees</div>
                  </div>
                  <div>
                    <div className="font-bold text-[#f95959]">
                      {Math.min(qualifiedCount, tier.invitees)} / {tier.invitees}
                    </div>
                    <div className="text-[10.5px] text-[#768096]">Deposit number</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canClaim}
                  onClick={() => claimTier(tier.id, tier.reward)}
                  className={`w-full h-[38px] rounded-full font-bold text-[13px] ${
                    isClaimed
                      ? "bg-[#e2e8f0] text-[#64748b]"
                      : canClaim
                      ? "daman-gradient text-white shadow-sm"
                      : "bg-[#f1f5f9] text-[#94a3b8]"
                  }`}
                >
                  {isClaimed ? "Received" : canClaim ? "Claim Reward" : "Unfinished"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InvitationBonusRulesView() {
  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Invitation reward rules" backHref="/activity/invitation-bonus" />
      <div className="p-3 space-y-3">
        <div className="bg-white rounded-[12px] p-4 space-y-2.5 text-[12.5px] text-[#51596c]">
          {BDG_INVITATION_BONUS_RULES.map((r, i) => (
            <div key={i} className="flex gap-2">
              <span className="font-bold text-[#f95959] shrink-0">0{i + 1}</span>
              <span>{r}</span>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-[12px] overflow-hidden shadow-sm">
          <div className="daman-gradient px-3 py-2 text-white grid grid-cols-3 text-[11.5px] font-bold text-center">
            <span>Invite Account</span>
            <span>Deposit Amount</span>
            <span>Bonus</span>
          </div>
          <div className="divide-y divide-[#f0f2f7] text-[12px] text-center">
            {BDG_INVITATION_BONUS_TIERS.map((t) => (
              <div key={t.id} className="grid grid-cols-3 py-2">
                <span>{t.invitees.toLocaleString("en-IN")} people</span>
                <span>₹{t.minDeposit}.00</span>
                <span className="font-bold text-[#18b660]">₹{t.reward.toLocaleString("en-IN")}.00</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function InvitationBonusRecordView() {
  const { referralSummary } = useActivityData();
  const directs = referralSummary.subordinates.filter((s) => s.tier === 1);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Invitation record" backHref="/activity/invitation-bonus" />
      <div className="p-3 space-y-2.5">
        {directs.length === 0 ? (
          <div className="py-14 text-center text-[13px] text-[#768096]">No invitation records yet.</div>
        ) : (
          directs.map((d) => (
            <div key={d.user.id} className="bg-white rounded-[10px] p-3.5 shadow-sm space-y-1.5 text-[12px]">
              <div className="flex justify-between font-bold">
                <span>{d.user.displayName}</span>
                <span className="font-mono text-[#768096]">UID:{d.user.uid}</span>
              </div>
              <div className="flex justify-between text-[#768096]">
                <span>Registration time</span>
                <span>{d.user.createdAt.replace("T", " ").slice(0, 19)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#768096]">Deposit amount</span>
                <span className="font-bold text-[#feaa57]">₹{d.depositAmount.toFixed(2)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- 4. BETTING REBATE (/activity/rebate) ---------- */
export function BettingRebateView() {
  const { store, user, userExt, creditWallet } = useActivityData();
  const [tab, setTab] = useState("All");
  const [msg, setMsg] = useState("");

  const totalWager = Number(user?.totalWager || 0);
  const vipInfo = computeUserVipInfo(totalWager);
  const rebateRatePct = vipInfo.current.rebatePct;
  const accruedTotal = Number(((totalWager * rebateRatePct) / 100).toFixed(2));
  const claimable = Math.max(0, Number((accruedTotal - (userExt?.rebateTotal || 0)).toFixed(2)));

  const handleClaim = () => {
    if (!user || claimable <= 0) {
      setMsg("No rebate available to claim right now.");
      return;
    }
    creditWallet(claimable);
    updateUserExt(
      user.id,
      (prev) => ({
        ...prev,
        rebateClaimedToday: Number((prev.rebateClaimedToday + claimable).toFixed(2)),
        rebateTotal: Number((prev.rebateTotal + claimable).toFixed(2)),
        rebateHistory: [
          {
            id: `rb-${Date.now()}`,
            category: tab,
            betAmount: totalWager,
            ratePct: rebateRatePct,
            amount: claimable,
            status: "Completed",
            createdAt: new Date().toISOString(),
          },
          ...prev.rebateHistory,
        ],
        transactions: [
          {
            id: `tx-${Date.now()}`,
            userId: user.id,
            uid: user.uid,
            type: "REBATE",
            title: `One-Click Betting Rebate (${tab})`,
            amount: claimable,
            status: "COMPLETED",
            createdAt: new Date().toISOString(),
          },
          ...prev.transactions,
        ],
      }),
      {
        userId: user.id,
        uid: user.uid,
        displayName: user.displayName,
        kind: "REBATE",
        label: `One-Click Rebate (${tab})`,
        amount: claimable,
      }
    );
    setMsg(`One-Click Rebate claimed: +₹${claimable.toFixed(2)}!`);
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Betting rebate" backHref="/activity" />
      <div className="flex gap-1.5 p-2.5 bg-white border-b border-[#eef0f6] overflow-x-auto">
        {["All", "Lottery", "Casino", "Rummy", "Slots"].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setTab(c)}
            className={`px-4 py-1.5 rounded-full text-[12px] font-bold shrink-0 ${
              tab === c ? "daman-gradient text-white" : "bg-[#f7f8ff] text-[#768096]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="p-3 space-y-3">
        <div className="bg-white rounded-[12px] p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-bold">{tab} — Total betting rebate</span>
            <span className="px-2 py-0.5 rounded-full bg-[#fff1f0] text-[#f95959] text-[10.5px] font-bold">
              {vipInfo.current.name} · {rebateRatePct}%
            </span>
          </div>
          <div className="text-[28px] font-black text-[#f95959] tabular-nums">
            ₹{claimable.toFixed(2)}
          </div>
          <p className="text-[11px] text-[#768096]">
            Upgrade VIP level to increase rebate rate · Automatic code washing at 01:00:00 every morning
          </p>
          <div className="grid grid-cols-2 gap-2.5 text-center text-[12px]">
            <div className="p-2.5 rounded-[10px] bg-[#f7f8ff]">
              <div className="font-bold text-[#1e2637]">₹{(userExt?.rebateClaimedToday || 0).toFixed(2)}</div>
              <div className="text-[10.5px] text-[#768096]">Today rebate</div>
            </div>
            <div className="p-2.5 rounded-[10px] bg-[#f7f8ff]">
              <div className="font-bold text-[#18b660]">₹{(userExt?.rebateTotal || 0).toFixed(2)}</div>
              <div className="text-[10.5px] text-[#768096]">Total rebate</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClaim}
            className="w-full h-[40px] rounded-full daman-gradient text-white font-bold text-[14px]"
          >
            One-Click Rebate
          </button>
          {msg && <div className="text-[12px] font-bold text-center text-[#18b660]">{msg}</div>}
        </div>

        <div className="bg-white rounded-[12px] p-3.5 shadow-sm space-y-2.5">
          <div className="text-[14px] font-bold">Rebate history</div>
          {(userExt?.rebateHistory || []).length === 0 ? (
            <div className="py-8 text-center text-[12px] text-[#768096]">
              No rebate claims yet. Current admin rates:{" "}
              {(store?.promotions.bettingRebate.rates || []).map((r) => `${r.category} ${r.ratePct}%`).join(" · ")}
            </div>
          ) : (
            (userExt?.rebateHistory || []).map((h) => (
              <div key={h.id} className="p-3 rounded-[10px] bg-[#f7f8ff] space-y-1 text-[11.5px]">
                <div className="flex justify-between font-bold">
                  <span>{h.category}</span>
                  <span className="text-[#18b660]">{h.status}</span>
                </div>
                <div className="flex justify-between text-[#768096]">
                  <span>Rebate rate: {h.ratePct}%</span>
                  <span className="font-bold text-[#feaa57]">+₹{h.amount.toFixed(2)}</span>
                </div>
                <div className="text-[10px] text-[#768096]">{h.createdAt.replace("T", " ").slice(0, 19)}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- 5. SUPER JACKPOT (/activity/super-jackpot) ---------- */
export function SuperJackpotView() {
  const { store } = useActivityData();
  const [tab, setTab] = useState<"jackpot" | "stars" | "rules">("jackpot");

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Super Jackpot" backHref="/activity" />
      <section className="daman-gradient p-5 text-white text-center space-y-1">
        <Trophy className="w-9 h-9 mx-auto text-[#fde047]" />
        <div className="text-[12px] opacity-90">Live Super Jackpot Pool</div>
        <div className="text-[28px] font-black tabular-nums">
          ₹{(store?.promotions.superJackpot.poolDisplayAmount || 2500000).toLocaleString("en-IN")}
        </div>
      </section>

      <div className="grid grid-cols-3 bg-white border-b border-[#eef0f6] text-[12.5px]">
        {(
          [
            { id: "jackpot", label: "Rewards" },
            { id: "stars", label: "Winning star" },
            { id: "rules", label: "Rule" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`py-3 font-medium border-b-2 ${
              tab === t.id ? "border-[#f95959] text-[#f95959] font-bold" : "border-transparent text-[#768096]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-3 space-y-3">
        {tab === "jackpot" && (
          <>
            <div className="bg-white rounded-[12px] p-4 text-center space-y-3 shadow-sm">
              <p className="text-[12.5px] text-[#768096]">
                Hit a 20X+ multiplier in Slots, Win Go, or Aviator to earn extra bonus rewards valid for 30 days.
              </p>
              <Link
                href="/games/big-small"
                className="inline-flex items-center justify-center w-full h-[40px] rounded-full daman-gradient text-white font-bold text-[14px]"
              >
                Go bet
              </Link>
            </div>
            <div className="bg-white rounded-[12px] overflow-hidden shadow-sm">
              <div className="daman-gradient px-2 py-2 text-white grid grid-cols-5 text-[10.5px] font-bold text-center">
                <span>Bet</span>
                <span>20X–29X</span>
                <span>30X–39X</span>
                <span>40X–59X</span>
                <span>60X+</span>
              </div>
              <div className="divide-y divide-[#f0f2f7] text-[11px] text-center">
                {BDG_JACKPOT_TABLE.map((r) => (
                  <div key={r.betRange} className="grid grid-cols-5 py-2.5">
                    <span className="font-semibold">{r.betRange}</span>
                    <span>{r.m20}</span>
                    <span>{r.m30}</span>
                    <span>{r.m40}</span>
                    <span className="font-bold text-[#f95959]">{r.m60}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "stars" && (
          <div className="space-y-2.5">
            {BDG_WINNING_STARS.map((s, i) => (
              <div key={i} className="bg-white rounded-[12px] p-3.5 shadow-sm flex items-center justify-between text-[12px]">
                <div>
                  <div className="font-bold">{s.name}</div>
                  <div className="text-[11px] text-[#768096]">{s.game} · {s.time}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#f95959]">{s.multiplier}</div>
                  <div className="font-bold text-[#18b660]">+₹{s.reward.toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "rules" && (
          <div className="bg-white rounded-[12px] p-4 space-y-2.5 text-[12.5px] text-[#51596c]">
            {BDG_JACKPOT_RULES.map((r, i) => (
              <div key={i} className="flex gap-2">
                <span className="font-bold text-[#f95959] shrink-0">0{i + 1}</span>
                <span>{r}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 6. GIFTS / REDEEM CODE (/activity/gifts) ---------- */
export function RedeemGiftView() {
  const { store, ext, user, userExt, creditWallet } = useActivityData();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [isErr, setIsErr] = useState(false);

  const handleRedeem = () => {
    setMsg("");
    setIsErr(false);
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setIsErr(true);
      setMsg("Please enter the gift redemption code.");
      return;
    }
    if (!store || !ext) return;

    // 1. Check cash gift codes
    const foundGift = store.promotions.gifts.codes.find(
      (c) => c.code.toUpperCase() === clean && c.active && c.usedCount < c.maxUses
    );
    if (foundGift) {
      saveZayranStore({
        ...store,
        promotions: {
          ...store.promotions,
          gifts: {
            ...store.promotions.gifts,
            codes: store.promotions.gifts.codes.map((c) =>
              c.code === foundGift.code ? { ...c, usedCount: c.usedCount + 1 } : c
            ),
          },
        },
      });
      creditWallet(foundGift.amount);
      updateUserExt(
        user?.id,
        (prev) => ({
          ...prev,
          giftHistory: [
            { id: `gf-${Date.now()}`, code: clean, rewardText: `Cash ₹${foundGift.amount}`, createdAt: new Date().toISOString() },
            ...prev.giftHistory,
          ],
          transactions: [
            {
              id: `tx-${Date.now()}`,
              userId: user?.id || "guest",
              uid: user?.uid || "GUEST",
              type: "GIFT",
              title: `Gift Code ${clean}`,
              amount: foundGift.amount,
              status: "COMPLETED",
              createdAt: new Date().toISOString(),
            },
            ...prev.transactions,
          ],
        }),
        user
          ? { userId: user.id, uid: user.uid, displayName: user.displayName, kind: "GIFT", label: `Gift ${clean}`, amount: foundGift.amount }
          : undefined
      );
      setMsg(`Redeemed ${clean}: +₹${foundGift.amount} credited directly to your wallet!`);
      setCode("");
      return;
    }

    // 2. Check coupon templates
    const foundCoupon = ext.couponTemplates.find((c) => c.code.toUpperCase() === clean);
    if (foundCoupon) {
      updateUserExt(user?.id, (prev) => ({
        ...prev,
        coupons: [
          {
            id: `cpn-${Date.now()}`,
            code: foundCoupon.code,
            title: foundCoupon.title,
            amount: foundCoupon.amount,
            minDeposit: foundCoupon.minDeposit,
            status: "UNUSED",
            expiresAt: foundCoupon.expiresAt,
            createdAt: new Date().toISOString(),
          },
          ...prev.coupons,
        ],
        giftHistory: [
          { id: `gf-${Date.now()}`, code: clean, rewardText: `Coupon ₹${foundCoupon.amount}`, createdAt: new Date().toISOString() },
          ...prev.giftHistory,
        ],
      }));
      setMsg(`Coupon ${clean} added to 'My Top-Up Coupons'!`);
      setCode("");
      return;
    }

    setIsErr(true);
    setMsg("Invalid, expired, or fully redeemed gift code.");
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Gift" backHref="/activity" />
      <img src="/daman/activity/gifts-banner.png" alt="Gifts" className="w-full h-[155px] object-cover" />
      <div className="p-3 space-y-3">
        <div className="bg-white rounded-[12px] p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-[14px] font-bold">
            <Gift className="w-4 h-4 text-[#f95959]" /> Please enter the gift code below
          </div>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Please enter gift code"
            className="w-full h-[44px] px-3.5 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1] text-[14px] font-mono uppercase outline-none focus:border-[#f95959]"
          />
          <button
            type="button"
            onClick={handleRedeem}
            className="w-full h-[42px] rounded-full daman-gradient text-white font-bold text-[15px]"
          >
            Receive
          </button>
          {msg && (
            <div className={`text-[12px] font-bold text-center ${isErr ? "text-[#fb5b5b]" : "text-[#18b660]"}`}>
              {msg}
            </div>
          )}
        </div>

        <div className="bg-white rounded-[12px] p-4 shadow-sm space-y-1.5 text-[12px] text-[#768096]">
          <div className="font-bold text-[#1e2637]">Redemption Notes</div>
          <p>
            One code claims one gift. Cash is credited directly; coupons go to &apos;My Top-Up Coupons&apos;.
            Coupons have a spending threshold and a validity period — please use them before they expire.
          </p>
        </div>

        <div className="bg-white rounded-[12px] p-4 shadow-sm space-y-2">
          <div className="text-[14px] font-bold">History</div>
          {(userExt?.giftHistory || []).length === 0 ? (
            <div className="py-6 text-center text-[12px] text-[#768096]">No gift history yet.</div>
          ) : (
            (userExt?.giftHistory || []).map((g) => (
              <div key={g.id} className="p-2.5 rounded-[8px] bg-[#f7f8ff] flex justify-between text-[12px]">
                <div>
                  <span className="font-mono font-bold text-[#f95959]">{g.code}</span>
                  <div className="text-[10px] text-[#768096]">{g.createdAt.replace("T", " ").slice(0, 19)}</div>
                </div>
                <span className="font-bold text-[#18b660]">{g.rewardText}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- 7. ATTENDANCE BONUS (/activity/attendance) ---------- */
export function AttendanceBonusView() {
  const { user, userExt, creditWallet } = useActivityData();
  const [tab, setTab] = useState<"signin" | "rules" | "record">("signin");
  const [msg, setMsg] = useState("");

  const today = new Date().toISOString().slice(0, 10);
  const streak = userExt?.attendanceStreak || 0;
  const alreadyChecked = userExt?.attendanceLastDate === today;
  const nextDay = streak >= 7 ? 1 : streak + 1;

  const handleAttendance = () => {
    if (!user) {
      setMsg("Please log in first to claim attendance rewards.");
      return;
    }
    if (alreadyChecked) {
      setMsg("You have already checked in today!");
      return;
    }
    const tier = BDG_ATTENDANCE_TIERS.find((t) => t.day === nextDay) || BDG_ATTENDANCE_TIERS[0];
    creditWallet(tier.reward);
    updateUserExt(
      user.id,
      (prev) => ({
        ...prev,
        attendanceStreak: nextDay,
        attendanceAccumulated: Number((prev.attendanceAccumulated + tier.reward).toFixed(2)),
        attendanceLastDate: today,
        attendanceHistory: [
          { id: `att-${Date.now()}`, day: nextDay, reward: tier.reward, createdAt: new Date().toISOString() },
          ...prev.attendanceHistory,
        ],
        transactions: [
          {
            id: `tx-${Date.now()}`,
            userId: user.id,
            uid: user.uid,
            type: "ATTENDANCE_BONUS",
            title: `Attendance Bonus Day ${nextDay}`,
            amount: tier.reward,
            status: "COMPLETED",
            createdAt: new Date().toISOString(),
          },
          ...prev.transactions,
        ],
      }),
      {
        userId: user.id,
        uid: user.uid,
        displayName: user.displayName,
        kind: "ATTENDANCE_BONUS",
        label: `Day ${nextDay} Check-In`,
        amount: tier.reward,
      }
    );
    setMsg(`Day ${nextDay} attendance completed: +₹${tier.reward}.00!`);
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Attendance" backHref="/activity" />
      <section className="daman-gradient px-4 py-4 text-white space-y-2">
        <div className="text-[18px] font-bold">Attendance bonus</div>
        <p className="text-[12px] opacity-95">
          The more consecutive days you sign in, the higher the reward will be.
        </p>
        <div className="flex items-center justify-between pt-1 text-[12px]">
          <span className="px-3 py-1 rounded-full bg-white/20 font-bold">
            Attended consecutively {streak} Day
          </span>
          <span className="font-bold">
            Accumulated ₹{(userExt?.attendanceAccumulated || 0).toFixed(2)}
          </span>
        </div>
      </section>

      <div className="grid grid-cols-3 bg-white border-b border-[#eef0f6] text-[12.5px]">
        {(
          [
            { id: "signin", label: "Check-in" },
            { id: "rules", label: "Game rules" },
            { id: "record", label: "Record" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`py-3 font-medium border-b-2 ${
              tab === t.id ? "border-[#f95959] text-[#f95959] font-bold" : "border-transparent text-[#768096]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-3 space-y-3">
        {tab === "signin" && (
          <>
            <div className="grid grid-cols-3 gap-2.5">
              {BDG_ATTENDANCE_TIERS.map((d) => {
                const done = d.day <= streak;
                const isNext = d.day === nextDay && !alreadyChecked;
                return (
                  <div
                    key={d.day}
                    className={`rounded-[12px] p-3 text-center space-y-1 shadow-sm border ${
                      done
                        ? "bg-[#ecfdf3] border-[#18b660]/40"
                        : isNext
                        ? "bg-[#fff4f3] border-[#f95959]"
                        : "bg-white border-transparent"
                    } ${d.day === 7 ? "col-span-3 flex items-center justify-between px-5" : ""}`}
                  >
                    <div className="font-bold text-[15px] text-[#f95959]">
                      ₹{d.reward.toLocaleString("en-IN")}
                    </div>
                    <div className="flex items-center justify-center gap-1 text-[11.5px] font-semibold">
                      {done ? <Check className="w-3.5 h-3.5 text-[#18b660]" /> : <CalendarCheck className="w-3.5 h-3.5 text-[#f95959]" />}
                      <span>Day {d.day}</span>
                    </div>
                    <div className="text-[10px] text-[#768096]">
                      Acc. ₹{d.accumulated.toLocaleString("en-IN")}
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              disabled={alreadyChecked}
              onClick={handleAttendance}
              className="w-full h-[42px] rounded-full daman-gradient text-white font-bold text-[15px] disabled:opacity-55"
            >
              {alreadyChecked ? "Already Attended Today" : "Attendance"}
            </button>
            {msg && <div className="text-center text-[12px] font-bold text-[#18b660]">{msg}</div>}
          </>
        )}

        {tab === "rules" && (
          <div className="bg-white rounded-[12px] p-4 space-y-2.5 text-[12.5px] text-[#51596c]">
            {BDG_ATTENDANCE_RULES.map((r, i) => (
              <div key={i} className="flex gap-2">
                <span className="font-bold text-[#f95959] shrink-0">0{i + 1}</span>
                <span>{r}</span>
              </div>
            ))}
          </div>
        )}

        {tab === "record" && (
          <div className="space-y-2">
            {(userExt?.attendanceHistory || []).length === 0 ? (
              <div className="py-12 text-center text-[13px] text-[#768096]">No attendance records yet.</div>
            ) : (
              (userExt?.attendanceHistory || []).map((r) => (
                <div key={r.id} className="bg-white rounded-[10px] p-3 shadow-sm flex justify-between text-[12px]">
                  <div>
                    <div className="font-bold">Day {r.day} Attendance</div>
                    <div className="text-[10.5px] text-[#768096]">{r.createdAt.replace("T", " ").slice(0, 19)}</div>
                  </div>
                  <span className="font-bold text-[#18b660]">+₹{r.reward}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 8. ACTIVITY DETAIL (/activity/detail?id=...) ---------- */
export function ActivityDetailView() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "226";
  const { ext } = useActivityData();
  const banner = ext?.eventBanners.find((b) => b.id === id) || ext?.eventBanners[0];

  if (!banner) return null;

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Activity details" backHref="/activity" />
      <img src={banner.img} alt={banner.title} className="w-full h-[180px] object-cover" />
      <div className="p-3 space-y-3">
        <div className="bg-white rounded-[12px] p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-bold">{banner.title}</h2>
            <span className="px-2 py-0.5 rounded-full bg-[#fff1f0] text-[#f95959] text-[10px] font-bold shrink-0">
              {banner.tag}
            </span>
          </div>
          <div className="text-[11px] text-[#768096] inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#f95959]" /> {banner.dateRange}
          </div>
          <p className="text-[13px] text-[#51596c] leading-relaxed">{banner.summary}</p>
        </div>

        {banner.tiers && banner.tiers.length > 0 && (
          <div className="bg-white rounded-[12px] overflow-hidden shadow-sm">
            <div className="daman-gradient px-3 py-2 text-white flex justify-between text-[12px] font-bold">
              <span>Requirement</span>
              <span>Bonus Reward</span>
            </div>
            <div className="divide-y divide-[#f0f2f7] text-[12.5px]">
              {banner.tiers.map((t, i) => (
                <div key={i} className="px-3 py-2.5 flex justify-between">
                  <span className="text-[#51596c]">{t.label}</span>
                  <span className="font-bold text-[#18b660]">{t.reward}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {banner.rules && banner.rules.length > 0 && (
          <div className="bg-white rounded-[12px] p-4 shadow-sm space-y-2 text-[12px] text-[#51596c]">
            <div className="font-bold text-[#1e2637]">Rules</div>
            {banner.rules.map((r, i) => (
              <div key={i} className="flex gap-2">
                <span className="font-bold text-[#f95959]">0{i + 1}</span>
                <span>{r}</span>
              </div>
            ))}
          </div>
        )}

        {banner.href && (
          <Link
            href={banner.href}
            className="w-full h-[42px] rounded-full daman-gradient text-white font-bold text-[14px] flex items-center justify-center"
          >
            Open Activity
          </Link>
        )}
      </div>
    </div>
  );
}
