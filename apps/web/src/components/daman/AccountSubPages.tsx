"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Copy, Crown, Vault } from "lucide-react";
import {
  getSessionUser,
  loadZayranStore,
  saveZayranStore,
  setSessionUser,
  type ZayranStoreState,
  type ZayranUser,
} from "@/lib/zayran-store";
import {
  BDG_AVATARS,
  BDG_GUIDE_STEPS,
  BDG_VIP_LEVELS,
  BDG_VIP_RULES,
  computeUserVipInfo,
  getUserExt,
  loadBdgExt,
  updateUserExt,
  type BdgExtStore,
} from "@/lib/bdg-referral";
import { SubPageHeader } from "./SubPageHeader";

function useAccountLive() {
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
  return { store, ext, user, userExt };
}

/* ---------- 1. VIP (/vip) ---------- */
export function VipCenterView() {
  const { store, user, userExt } = useAccountLive();
  const [tab, setTab] = useState<"levels" | "rebate" | "rules">("levels");
  const [msg, setMsg] = useState("");

  const vip = computeUserVipInfo(Number(user?.totalWager || 0));
  const currentMonth = new Date().toISOString().slice(0, 7);

  const claimLevelUp = (lvl: number, bonus: number) => {
    if (!user || !store || bonus <= 0) return;
    if (userExt?.vipClaimedLevelUps.includes(lvl)) return;
    saveZayranStore({
      ...store,
      users: store.users.map((u) =>
        u.id === user.id ? { ...u, balance: Number((u.balance + bonus).toFixed(2)) } : u
      ),
    });
    updateUserExt(
      user.id,
      (prev) => ({
        ...prev,
        vipClaimedLevelUps: [...prev.vipClaimedLevelUps, lvl],
        transactions: [
          {
            id: `tx-${Date.now()}`,
            userId: user.id,
            uid: user.uid,
            type: "VIP_REWARD",
            title: `VIP${lvl} Level-Up Reward`,
            amount: bonus,
            status: "COMPLETED",
            createdAt: new Date().toISOString(),
          },
          ...prev.transactions,
        ],
      }),
      { userId: user.id, uid: user.uid, displayName: user.displayName, kind: "VIP_REWARD", label: `VIP${lvl} Level-Up`, amount: bonus }
    );
    setMsg(`Claimed VIP${lvl} level-up reward: +₹${bonus}!`);
  };

  const claimMonthly = () => {
    if (!user || !store || vip.current.monthlyBonus <= 0) return;
    if (userExt?.vipLastMonthlyClaimMonth === currentMonth) return;
    const bonus = vip.current.monthlyBonus;
    saveZayranStore({
      ...store,
      users: store.users.map((u) =>
        u.id === user.id ? { ...u, balance: Number((u.balance + bonus).toFixed(2)) } : u
      ),
    });
    updateUserExt(
      user.id,
      (prev) => ({
        ...prev,
        vipLastMonthlyClaimMonth: currentMonth,
        transactions: [
          {
            id: `tx-${Date.now()}`,
            userId: user.id,
            uid: user.uid,
            type: "VIP_REWARD",
            title: `${vip.current.name} Monthly Reward`,
            amount: bonus,
            status: "COMPLETED",
            createdAt: new Date().toISOString(),
          },
          ...prev.transactions,
        ],
      }),
      { userId: user.id, uid: user.uid, displayName: user.displayName, kind: "VIP_REWARD", label: `${vip.current.name} Monthly`, amount: bonus }
    );
    setMsg(`Claimed ${vip.current.name} monthly reward: +₹${bonus}!`);
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="VIP" variant="coral" backHref="/main" />
      <section className="daman-gradient px-4 pt-3 pb-6 text-white space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#fde047]" />
              <span className="text-[20px] font-black">{vip.current.name}</span>
            </div>
            <div className="text-[11.5px] opacity-90 mt-0.5">
              Bet ₹1 = 1 EXP · Rebate rate: {vip.current.rebateRate}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] opacity-85">My Experience</div>
            <div className="text-[18px] font-bold tabular-nums">{vip.exp.toLocaleString("en-IN")} EXP</div>
          </div>
        </div>
        <div className="space-y-1">
          <div className="h-2 rounded-full bg-white/30 overflow-hidden">
            <div className="h-full bg-[#fde047]" style={{ width: `${vip.pct}%` }} />
          </div>
          <div className="text-[11px] flex justify-between opacity-90">
            <span>{vip.current.name}</span>
            <span>{vip.next ? `Next: ${vip.next.name} (${vip.next.expRequired.toLocaleString("en-IN")} EXP)` : "MAX VIP"}</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-3 bg-white border-b border-[#eef0f6] text-[12.5px]">
        {(
          [
            { id: "levels", label: "Benefits" },
            { id: "rebate", label: "Rebate Details" },
            { id: "rules", label: "Rules" },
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
        {msg && <div className="p-2.5 rounded-[10px] bg-[#ecfdf3] text-[#18b660] text-[12px] font-bold text-center">{msg}</div>}

        {tab === "levels" && (
          <>
            {vip.current.monthlyBonus > 0 && (
              <div className="bg-white rounded-[12px] p-4 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-[13.5px] font-bold">{vip.current.name} Monthly Reward</div>
                  <div className="text-[11px] text-[#768096]">Settled on the 1st of every month</div>
                </div>
                <button
                  type="button"
                  disabled={userExt?.vipLastMonthlyClaimMonth === currentMonth}
                  onClick={claimMonthly}
                  className="px-4 py-1.5 rounded-full daman-gradient text-white text-[12px] font-bold disabled:opacity-50"
                >
                  {userExt?.vipLastMonthlyClaimMonth === currentMonth ? "Claimed" : `Claim ₹${vip.current.monthlyBonus}`}
                </button>
              </div>
            )}

            <div className="space-y-2.5">
              {BDG_VIP_LEVELS.map((tier) => {
                const reached = vip.current.level >= tier.level;
                const claimed = userExt?.vipClaimedLevelUps.includes(tier.level);
                return (
                  <div
                    key={tier.level}
                    className={`bg-white rounded-[12px] p-3.5 shadow-sm space-y-2 ${
                      tier.level === vip.current.level ? "ring-1 ring-[#f95959]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[15px] font-black text-[#f95959]">{tier.name}</span>
                      <span className="text-[11.5px] text-[#768096]">
                        {tier.expRequired.toLocaleString("en-IN")} EXP
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div className="p-2 rounded-[8px] bg-[#f7f8ff]">
                        <div className="text-[#768096]">Level-Up</div>
                        <div className="font-bold text-[#18b660]">₹{tier.levelUpBonus.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="p-2 rounded-[8px] bg-[#f7f8ff]">
                        <div className="text-[#768096]">Monthly</div>
                        <div className="font-bold text-[#feaa57]">₹{tier.monthlyBonus.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="p-2 rounded-[8px] bg-[#f7f8ff]">
                        <div className="text-[#768096]">Rebate</div>
                        <div className="font-bold text-[#1e2637]">{tier.rebateRate}</div>
                      </div>
                    </div>
                    {tier.levelUpBonus > 0 && reached && (
                      <button
                        type="button"
                        disabled={claimed}
                        onClick={() => claimLevelUp(tier.level, tier.levelUpBonus)}
                        className="w-full h-[34px] rounded-full daman-gradient text-white text-[12px] font-bold disabled:opacity-50"
                      >
                        {claimed ? "Level-Up Claimed" : `Claim ₹${tier.levelUpBonus.toLocaleString("en-IN")} Level-Up Reward`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === "rebate" && (
          <div className="bg-white rounded-[12px] overflow-hidden shadow-sm">
            <div className="daman-gradient px-3 py-2 text-white grid grid-cols-5 text-[11px] font-bold text-center">
              <span>VIP</span>
              <span>Lottery</span>
              <span>Casino</span>
              <span>Slots</span>
              <span>PVC</span>
            </div>
            <div className="divide-y divide-[#f0f2f7] text-[12px] text-center">
              {BDG_VIP_LEVELS.map((v) => (
                <div key={v.level} className="grid grid-cols-5 py-2.5">
                  <span className="font-bold text-[#f95959]">{v.name}</span>
                  <span>{v.rebateRate}</span>
                  <span>{v.rebateRate}</span>
                  <span>{v.rebateRate}</span>
                  <span>{v.rebateRate}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "rules" && (
          <div className="bg-white rounded-[12px] p-4 space-y-2.5 text-[12.5px] text-[#51596c]">
            {BDG_VIP_RULES.map((r, i) => (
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

/* ---------- 2. SAFE (/main/safe) ---------- */
export function SafeVaultView() {
  const { store, user, userExt } = useAccountLive();
  const [amount, setAmount] = useState("100");
  const [msg, setMsg] = useState("");
  const [isErr, setIsErr] = useState(false);

  const move = (dir: "IN" | "OUT") => {
    setMsg("");
    setIsErr(false);
    const num = Number(amount);
    if (!user || !store || !Number.isFinite(num) || num <= 0) {
      setIsErr(true);
      setMsg("Please log in and enter a valid positive amount.");
      return;
    }
    const safeBal = userExt?.safeBalance || 0;
    if (dir === "IN" && num > user.balance) {
      setIsErr(true);
      setMsg("Insufficient main wallet balance.");
      return;
    }
    if (dir === "OUT" && num > safeBal) {
      setIsErr(true);
      setMsg("Insufficient Safe balance.");
      return;
    }

    saveZayranStore({
      ...store,
      users: store.users.map((u) =>
        u.id === user.id
          ? { ...u, balance: Number((u.balance + (dir === "IN" ? -num : num)).toFixed(2)) }
          : u
      ),
    });

    updateUserExt(
      user.id,
      (prev) => ({
        ...prev,
        safeBalance: Number((prev.safeBalance + (dir === "IN" ? num : -num)).toFixed(2)),
        safeHistory: [
          { id: `sf-${Date.now()}`, type: dir, amount: num, createdAt: new Date().toISOString() },
          ...prev.safeHistory,
        ],
        transactions: [
          {
            id: `tx-${Date.now()}`,
            userId: user.id,
            uid: user.uid,
            type: dir === "IN" ? "SAFE_IN" : "SAFE_OUT",
            title: dir === "IN" ? "Transfer to Safe" : "Transfer from Safe",
            amount: dir === "IN" ? -num : num,
            status: "COMPLETED",
            createdAt: new Date().toISOString(),
          },
          ...prev.transactions,
        ],
      }),
      { userId: user.id, uid: user.uid, displayName: user.displayName, kind: "SAFE", label: dir === "IN" ? "Safe Transfer In" : "Safe Transfer Out", amount: num }
    );
    setMsg(dir === "IN" ? `Transferred ₹${num} into Safe!` : `Transferred ₹${num} back to Wallet!`);
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Safe" backHref="/main" />
      <div className="p-3 space-y-3">
        <div className="daman-gradient rounded-[14px] p-5 text-white text-center space-y-2 shadow-md">
          <Vault className="w-9 h-9 mx-auto text-[#fde047]" />
          <div className="text-[12px] opacity-90">Safe Vault Balance (0.1% daily interest)</div>
          <div className="text-[30px] font-black tabular-nums">
            ₹{(userExt?.safeBalance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11.5px] opacity-90">
            Main Wallet: ₹{(user?.balance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="bg-white rounded-[12px] p-4 shadow-sm space-y-3">
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            className="w-full h-[44px] px-3.5 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1] text-[15px] font-bold"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => move("IN")}
              className="h-[40px] rounded-full daman-gradient text-white font-bold text-[13.5px]"
            >
              Transfer In
            </button>
            <button
              type="button"
              onClick={() => move("OUT")}
              className="h-[40px] rounded-full border border-[#f95959] text-[#f95959] bg-white font-bold text-[13.5px]"
            >
              Transfer Out
            </button>
          </div>
          {msg && (
            <div className={`text-[12px] text-center font-bold ${isErr ? "text-[#fb5b5b]" : "text-[#18b660]"}`}>
              {msg}
            </div>
          )}
        </div>

        <div className="bg-white rounded-[12px] p-4 shadow-sm space-y-2">
          <div className="text-[14px] font-bold">Historical Records</div>
          {(userExt?.safeHistory || []).length === 0 ? (
            <div className="py-6 text-center text-[12px] text-[#768096]">No Safe transfers yet.</div>
          ) : (
            (userExt?.safeHistory || []).map((h) => (
              <div key={h.id} className="p-2.5 rounded-[8px] bg-[#f7f8ff] flex justify-between text-[12px]">
                <div>
                  <div className="font-semibold">{h.type === "IN" ? "Transfer In" : "Transfer Out"}</div>
                  <div className="text-[10px] text-[#768096]">{h.createdAt.replace("T", " ").slice(0, 19)}</div>
                </div>
                <span className={`font-bold ${h.type === "IN" ? "text-[#18b660]" : "text-[#f95959]"}`}>
                  ₹{h.amount.toFixed(2)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. BET RECORDS (/main/bet-records) ---------- */
export function BetRecordsView() {
  const { store, user } = useAccountLive();
  const [cat, setCat] = useState("All");
  const [date, setDate] = useState("");

  const list = useMemo(() => {
    const raw = (store?.gameHistory || []).filter((g) => !user || g.uid === user.uid || g.uid === "DEMO");
    return raw.filter((g) => {
      if (cat !== "All" && !g.gameName.toLowerCase().includes(cat.toLowerCase()) && !g.gameType.toLowerCase().includes(cat.toLowerCase())) {
        return false;
      }
      if (date && !g.createdAt.startsWith(date)) return false;
      return true;
    });
  }, [store, user, cat, date]);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Bet history" backHref="/main" />
      <div className="flex gap-1.5 p-2.5 bg-white border-b border-[#eef0f6] overflow-x-auto">
        {["All", "Win Go", "Aviator", "Lucky Jet", "Chicken", "Mines", "K3"].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold shrink-0 ${
              cat === c ? "daman-gradient text-white" : "bg-[#f7f8ff] text-[#768096]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="p-3 space-y-2.5">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full h-[38px] px-3 rounded-[8px] bg-white border border-[#eef0f6] text-[12.5px]"
        />
        {list.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-[#768096]">No bet records found.</div>
        ) : (
          list.map((b) => (
            <div key={b.id} className="bg-white rounded-[10px] p-3.5 shadow-sm space-y-1.5 text-[12px]">
              <div className="flex justify-between font-bold pb-1.5 border-b border-[#f0f2f7]">
                <span>{b.gameName}</span>
                <span className={b.isWin ? "text-[#18b660]" : "text-[#fb5b5b]"}>
                  {b.isWin ? "Win" : "Lose"}
                </span>
              </div>
              <div className="flex justify-between text-[#768096]">
                <span>Period</span>
                <span className="font-mono text-[#1e2637]">{b.roundNumber}</span>
              </div>
              <div className="flex justify-between text-[#768096]">
                <span>Select</span>
                <span className="font-semibold text-[#1e2637]">{b.choice}</span>
              </div>
              <div className="flex justify-between text-[#768096]">
                <span>Total bet</span>
                <span>₹{b.wager.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#768096]">
                <span>Profit / loss</span>
                <span className={`font-bold ${b.isWin ? "text-[#18b660]" : "text-[#fb5b5b]"}`}>
                  {b.isWin ? `+₹${(b.payout - b.wager).toFixed(2)}` : `-₹${b.wager.toFixed(2)}`}
                </span>
              </div>
              <div className="text-[10px] text-[#94a3b8] text-right">
                {b.createdAt.replace("T", " ").slice(0, 19)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- 4. TRANSACTIONS (/main/transactions) ---------- */
export function TransactionsHistoryView() {
  const { userExt } = useAccountLive();
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [date, setDate] = useState("");

  const list = useMemo(() => {
    return (userExt?.transactions || []).filter((t) => {
      if (typeFilter !== "ALL" && t.type !== typeFilter) return false;
      if (date && !t.createdAt.startsWith(date)) return false;
      return true;
    });
  }, [userExt, typeFilter, date]);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Transaction history" backHref="/main" />
      <div className="p-3 space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-[38px] px-2.5 rounded-[8px] bg-white border border-[#eef0f6] text-[12px]"
          >
            <option value="ALL">All</option>
            <option value="INVITATION_BONUS">Invitation bonus</option>
            <option value="ATTENDANCE_BONUS">Attendance bonus</option>
            <option value="WEEKLY_PASS">Weekly Pass</option>
            <option value="REBATE">One-Click rebate</option>
            <option value="VIP_REWARD">VIP reward</option>
            <option value="GIFT">Gift redemption</option>
            <option value="SAFE_IN">Safe Transfer In</option>
            <option value="SAFE_OUT">Safe Transfer Out</option>
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-[38px] px-2.5 rounded-[8px] bg-white border border-[#eef0f6] text-[12px]"
          />
        </div>

        {list.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-[#768096]">No transactions yet.</div>
        ) : (
          list.map((t) => (
            <div key={t.id} className="bg-white rounded-[10px] p-3.5 shadow-sm flex justify-between text-[12px]">
              <div>
                <div className="font-bold text-[#1e2637]">{t.title}</div>
                <div className="text-[10.5px] text-[#768096]">{t.createdAt.replace("T", " ").slice(0, 19)}</div>
              </div>
              <div className="text-right">
                <div className={`font-bold ${t.amount >= 0 ? "text-[#18b660]" : "text-[#fb5b5b]"}`}>
                  {t.amount >= 0 ? "+" : ""}₹{t.amount.toFixed(2)}
                </div>
                <div className="text-[10px] text-[#94a3b8]">{t.type}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- 5. DEPOSIT HISTORY (/main/deposit-history) ---------- */
export function DepositHistoryView() {
  const { store, user } = useAccountLive();
  const [channel, setChannel] = useState("All");
  const [status, setStatus] = useState("ALL");

  const list = useMemo(() => {
    const raw = (store?.deposits || []).filter((d) => !user || d.uid === user.uid || d.userId === user.id);
    return raw.filter((d) => {
      if (channel !== "All" && !d.network.toLowerCase().includes(channel.toLowerCase())) return false;
      if (status !== "ALL" && d.status !== status) return false;
      return true;
    });
  }, [store, user, channel, status]);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Deposit history" backHref="/main" />
      <div className="flex gap-1.5 p-2.5 bg-white border-b border-[#eef0f6] overflow-x-auto">
        {["All", "TRC20", "BEP20", "UPI", "AR Pay"].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setChannel(c)}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold shrink-0 ${
              channel === c ? "daman-gradient text-white" : "bg-[#f7f8ff] text-[#768096]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="p-3 space-y-2.5">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full h-[38px] px-3 rounded-[8px] bg-white border border-[#eef0f6] text-[12.5px]"
        >
          <option value="ALL">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>

        {list.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-[#768096]">No deposit orders yet.</div>
        ) : (
          list.map((d) => (
            <div key={d.id} className="bg-white rounded-[10px] p-3.5 shadow-sm space-y-1 text-[12px]">
              <div className="flex justify-between font-bold">
                <span>₹{d.amount.toLocaleString("en-IN")} ({d.network})</span>
                <span className={d.status === "APPROVED" ? "text-[#18b660]" : d.status === "REJECTED" ? "text-[#fb5b5b]" : "text-[#feaa57]"}>
                  {d.status}
                </span>
              </div>
              <div className="text-[11px] font-mono text-[#768096]">Order: {d.id}</div>
              <div className="text-[10.5px] text-[#94a3b8]">{d.createdAt.replace("T", " ").slice(0, 19)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- 6. WITHDRAW HISTORY (/main/withdraw-history) ---------- */
export function WithdrawHistoryView() {
  const { store, user } = useAccountLive();
  const [channel, setChannel] = useState("All");
  const [status, setStatus] = useState("ALL");

  const list = useMemo(() => {
    const raw = (store?.withdrawals || []).filter((w) => !user || w.uid === user.uid || w.userId === user.id);
    return raw.filter((w) => {
      if (channel !== "All" && !w.network.toLowerCase().includes(channel.toLowerCase())) return false;
      if (status !== "ALL" && w.status !== status) return false;
      return true;
    });
  }, [store, user, channel, status]);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Withdrawal history" backHref="/main" />
      <div className="flex gap-1.5 p-2.5 bg-white border-b border-[#eef0f6] overflow-x-auto">
        {["All", "TRC20", "BEP20", "BANK", "UPI"].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setChannel(c)}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold shrink-0 ${
              channel === c ? "daman-gradient text-white" : "bg-[#f7f8ff] text-[#768096]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="p-3 space-y-2.5">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full h-[38px] px-3 rounded-[8px] bg-white border border-[#eef0f6] text-[12.5px]"
        >
          <option value="ALL">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>

        {list.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-[#768096]">No withdrawal orders yet.</div>
        ) : (
          list.map((w) => (
            <div key={w.id} className="bg-white rounded-[10px] p-3.5 shadow-sm space-y-1 text-[12px]">
              <div className="flex justify-between font-bold">
                <span>₹{w.amount.toLocaleString("en-IN")} ({w.network})</span>
                <span className={w.status === "APPROVED" ? "text-[#18b660]" : w.status === "REJECTED" ? "text-[#fb5b5b]" : "text-[#feaa57]"}>
                  {w.status}
                </span>
              </div>
              <div className="text-[11px] font-mono text-[#768096] truncate">{w.targetAddress}</div>
              <div className="text-[10.5px] text-[#94a3b8]">{w.createdAt.replace("T", " ").slice(0, 19)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- 7. MESSAGES / ANNOUNCEMENTS (/main/messages) ---------- */
export function MessagesView() {
  const searchParams = useSearchParams();
  const initial = searchParams.get("tab") === "site" ? "site" : "notification";
  const { ext, user, userExt } = useAccountLive();
  const [tab, setTab] = useState<"notification" | "site">(initial);

  const markAllRead = () => {
    if (!user) return;
    updateUserExt(user.id, (prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const notifications = (userExt?.notifications || []).filter((n) => n.tab === "notification");
  const announcements = ext?.siteAnnouncements || [];

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader
        title="Notification"
        rightLabel={tab === "notification" ? "Read all" : undefined}
        onRightClick={markAllRead}
        backHref="/main"
      />
      <div className="grid grid-cols-2 bg-white border-b border-[#eef0f6] text-[13px]">
        <button
          type="button"
          onClick={() => setTab("notification")}
          className={`py-3 border-b-2 ${tab === "notification" ? "border-[#f95959] text-[#f95959] font-bold" : "border-transparent text-[#768096]"}`}
        >
          Notification ({notifications.filter((n) => !n.read).length})
        </button>
        <button
          type="button"
          onClick={() => setTab("site")}
          className={`py-3 border-b-2 ${tab === "site" ? "border-[#f95959] text-[#f95959] font-bold" : "border-transparent text-[#768096]"}`}
        >
          Information ({announcements.length})
        </button>
      </div>

      <div className="p-3 space-y-2.5">
        {tab === "notification" ? (
          notifications.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-[#768096]">No notifications yet.</div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className={`bg-white rounded-[10px] p-3.5 shadow-sm space-y-1 ${!n.read ? "border-l-4 border-[#f95959]" : ""}`}>
                <div className="text-[13.5px] font-bold text-[#1e2637]">{n.title}</div>
                <p className="text-[12px] text-[#768096] leading-relaxed">{n.body}</p>
                <div className="text-[10px] text-[#94a3b8]">{n.createdAt.replace("T", " ").slice(0, 19)}</div>
              </div>
            ))
          )
        ) : (
          announcements.map((a) => (
            <div key={a.id} className="bg-white rounded-[10px] p-3.5 shadow-sm space-y-1">
              <div className="text-[13.5px] font-bold text-[#f95959]">{a.title}</div>
              <p className="text-[12px] text-[#51596c] leading-relaxed">{a.body}</p>
              <div className="text-[10px] text-[#94a3b8]">{a.createdAt.replace("T", " ").slice(0, 19)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- 8. COUPONS (/main/coupons) ---------- */
export function CouponsView() {
  const { userExt } = useAccountLive();
  const [tab, setTab] = useState<"UNUSED" | "USED" | "EXPIRED">("UNUSED");

  const list = (userExt?.coupons || []).filter((c) => c.status === tab);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="My Top-Up Coupons" backHref="/main" />
      <div className="grid grid-cols-3 bg-white border-b border-[#eef0f6] text-[13px]">
        {(["UNUSED", "USED", "EXPIRED"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`py-3 border-b-2 capitalize ${
              tab === t ? "border-[#f95959] text-[#f95959] font-bold" : "border-transparent text-[#768096]"
            }`}
          >
            {t.toLowerCase()}
          </button>
        ))}
      </div>
      <div className="p-3 space-y-2.5">
        {list.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-[#768096]">
            No {tab.toLowerCase()} coupons yet.
          </div>
        ) : (
          list.map((c) => (
            <div key={c.id} className="bg-white rounded-[12px] p-4 shadow-sm flex items-center justify-between border-l-4 border-[#feaa57]">
              <div>
                <div className="font-bold text-[14px]">{c.title}</div>
                <div className="text-[11px] text-[#768096]">
                  Min Deposit: ₹{c.minDeposit} · Exp: {c.expiresAt}
                </div>
                <div className="font-mono text-[11px] text-[#f95959] mt-0.5">{c.code}</div>
              </div>
              <div className="text-[20px] font-black text-[#feaa57]">₹{c.amount}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- 9. GAME STATS (/main/stats) ---------- */
export function GameStatsView() {
  const { store, user } = useAccountLive();
  const [tab, setTab] = useState<"today" | "yesterday" | "week" | "month">("today");

  const stats = useMemo(() => {
    const raw = (store?.gameHistory || []).filter((g) => !user || g.uid === user.uid || g.uid === "DEMO");
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const yest = new Date(now);
    yest.setUTCDate(now.getUTCDate() - 1);
    const yestStr = yest.toISOString().slice(0, 10);
    const weekAgo = new Date(now.getTime() - 7 * 86400_000).toISOString();
    const monthStr = now.toISOString().slice(0, 7);

    const filtered = raw.filter((g) => {
      if (tab === "today") return g.createdAt.startsWith(todayStr);
      if (tab === "yesterday") return g.createdAt.startsWith(yestStr);
      if (tab === "week") return g.createdAt >= weekAgo;
      return g.createdAt.startsWith(monthStr);
    });

    const totalBet = filtered.reduce((s, g) => s + g.wager, 0);
    const categories = ["Lottery", "Casino", "Slot", "Fish", "Sport", "ChessCard"].map((cat) => {
      const items = cat === "Lottery" ? filtered : [];
      return {
        name: cat,
        totalBet: items.reduce((s, g) => s + g.wager, 0),
        count: items.length,
        wins: items.reduce((s, g) => s + (g.isWin ? g.payout : 0), 0),
      };
    });
    return { totalBet, categories };
  }, [store, user, tab]);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Game statistics" backHref="/main" />
      <div className="grid grid-cols-4 bg-white border-b border-[#eef0f6] text-[12px]">
        {(
          [
            { id: "today", label: "Today" },
            { id: "yesterday", label: "Yesterday" },
            { id: "week", label: "This week" },
            { id: "month", label: "This month" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`py-3 border-b-2 ${tab === t.id ? "border-[#f95959] text-[#f95959] font-bold" : "border-transparent text-[#768096]"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="p-3 space-y-3">
        <div className="bg-white rounded-[12px] p-5 text-center shadow-sm">
          <div className="text-[26px] font-black text-[#feaa57] tabular-nums">
            ₹{stats.totalBet.toFixed(2)}
          </div>
          <div className="text-[12px] text-[#768096] mt-0.5">Total bet</div>
        </div>

        <div className="space-y-2.5">
          {stats.categories.map((c) => (
            <div key={c.name} className="bg-white rounded-[12px] p-3.5 shadow-sm space-y-1.5 text-[12px]">
              <div className="text-[14px] font-bold text-[#1e2637]">{c.name}</div>
              <div className="flex justify-between text-[#768096]">
                <span>Total bet</span>
                <span className="font-semibold text-[#1e2637]">₹{c.totalBet.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#768096]">
                <span>Number of bets</span>
                <span>{c.count}</span>
              </div>
              <div className="flex justify-between text-[#768096]">
                <span>Winning amount</span>
                <span className="font-bold text-[#feaa57]">₹{c.wins.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 10. SETTINGS CENTER (/main/settings) ---------- */
export function SettingCenterView() {
  const { store, user, userExt } = useAccountLive();
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [newPw, setNewPw] = useState("");
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) {
      setNickname(user.displayName);
      setEmail(user.email || "");
    }
  }, [user]);

  const handleAvatar = (avatar: string) => {
    updateUserExt(user?.id, (prev) => ({ ...prev, avatar }));
    setMsg("Avatar updated!");
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !store) return;
    const nextUsers = store.users.map((u) =>
      u.id === user.id
        ? {
            ...u,
            displayName: nickname.trim() || u.displayName,
            email: email.trim() || u.email,
            ...(newPw.trim().length >= 6 ? { password: newPw.trim() } : {}),
          }
        : u
    );
    saveZayranStore({ ...store, users: nextUsers });
    const updated = nextUsers.find((u) => u.id === user.id);
    if (updated) setSessionUser(updated);
    setNewPw("");
    setMsg("Settings & security info saved!");
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Settings Center" backHref="/main" />
      <div className="p-3 space-y-3">
        {msg && <div className="p-2.5 rounded-[10px] bg-[#ecfdf3] text-[#18b660] text-[12px] font-bold text-center">{msg}</div>}

        {/* Avatar Picker */}
        <div className="bg-white rounded-[12px] p-4 shadow-sm space-y-3">
          <div className="text-[14px] font-bold">Change avatar</div>
          <div className="grid grid-cols-5 gap-2.5">
            {BDG_AVATARS.map((av) => {
              const selected = (userExt?.avatar || "/daman/avatars/1.png") === av;
              return (
                <button
                  key={av}
                  type="button"
                  onClick={() => handleAvatar(av)}
                  className={`rounded-full overflow-hidden border-2 transition ${
                    selected ? "border-[#f95959] scale-105" : "border-transparent"
                  }`}
                >
                  <img src={av} alt="" className="w-full aspect-square object-cover" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Profile & Security Form */}
        <form onSubmit={handleSaveProfile} className="bg-white rounded-[12px] p-4 shadow-sm space-y-3 text-[13px]">
          <div className="flex items-center justify-between py-2 border-b border-[#f0f2f7]">
            <span className="text-[#768096]">UID</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(user?.uid || "");
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1 font-mono font-bold"
            >
              {user?.uid || "—"} {copied ? <Check className="w-3.5 h-3.5 text-[#18b660]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <div>
            <label className="block text-[12px] text-[#768096] mb-1">Nickname</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full h-[40px] px-3 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1]"
            />
          </div>
          <div className="pt-2 border-t border-[#f0f2f7] text-[13px] font-bold">Security information</div>
          <div>
            <label className="block text-[12px] text-[#768096] mb-1">Bind mailbox (Email)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email to bind"
              className="w-full h-[40px] px-3 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1]"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[#768096] mb-1">Login password (optional new password)</label>
            <input
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              placeholder="Leave blank to keep current password"
              className="w-full h-[40px] px-3 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1]"
            />
          </div>
          <button
            type="submit"
            className="w-full h-[42px] rounded-full daman-gradient text-white font-bold text-[14px]"
          >
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}

/* ---------- 11. FEEDBACK (/main/feedback) ---------- */
export function FeedbackView() {
  const { store, user } = useAccountLive();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");

  const myTickets = (store?.tickets || []).filter((t) => !user || t.uid === user.uid);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!store || !message.trim()) return;
    saveZayranStore({
      ...store,
      tickets: [
        {
          id: `tkt-${Date.now().toString().slice(-5)}`,
          uid: user?.uid || "GUEST",
          displayName: user?.displayName || "Guest",
          subject: subject.trim() || "Feedback",
          message: message.trim(),
          status: "OPEN",
          createdAt: new Date().toISOString(),
        },
        ...store.tickets,
      ],
    });
    setSubject("");
    setMessage("");
    setNotice("Feedback submitted! Our team will respond shortly.");
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Feedback" backHref="/main" />
      <div className="p-3 space-y-3">
        <form onSubmit={handleSubmit} className="bg-white rounded-[12px] p-4 shadow-sm space-y-3">
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="w-full h-[40px] px-3 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1] text-[13px]"
          />
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Welcome to feedback — describe your suggestion or issue..."
            className="w-full p-3 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1] text-[13px]"
          />
          <button
            type="submit"
            className="w-full h-[42px] rounded-full daman-gradient text-white font-bold text-[14px]"
          >
            Submit
          </button>
          {notice && <div className="text-[12px] text-center font-bold text-[#18b660]">{notice}</div>}
        </form>

        <div className="space-y-2.5">
          {myTickets.map((t) => (
            <div key={t.id} className="bg-white rounded-[10px] p-3.5 shadow-sm space-y-1.5 text-[12px]">
              <div className="flex justify-between font-bold">
                <span>{t.subject}</span>
                <span className={t.status === "RESOLVED" ? "text-[#18b660]" : "text-[#feaa57]"}>{t.status}</span>
              </div>
              <p className="text-[#768096]">{t.message}</p>
              {t.reply && (
                <div className="p-2.5 rounded-[8px] bg-[#fff4f3] text-[#1e2637] text-[11.5px]">
                  <strong className="text-[#f95959]">Admin Reply:</strong> {t.reply}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 12. BEGINNER'S GUIDE (/main/guide) ---------- */
export function GuideView() {
  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Beginner's Guide" backHref="/main" />
      <div className="p-3 space-y-2.5">
        {BDG_GUIDE_STEPS.map((g) => (
          <div key={g.step} className="bg-white rounded-[12px] p-4 shadow-sm space-y-1">
            <div className="inline-block px-2.5 py-0.5 rounded-full daman-gradient text-white text-[11px] font-bold">
              Step {g.step}
            </div>
            <div className="text-[14.5px] font-bold">{g.title}</div>
            <p className="text-[12.5px] text-[#768096] leading-relaxed">{g.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
