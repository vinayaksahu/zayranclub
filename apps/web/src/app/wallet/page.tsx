"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Wallet, ArrowDownToLine, ArrowUpFromLine, Send, X } from "lucide-react";
import { MenuCardIcon } from "@/components/DashboardIcons";
import {
  DepositRequestItem,
  WithdrawalRequestItem,
  ZayranUser,
  getSessionUser,
  loadZayranStore,
  saveZayranStore,
} from "@/lib/zayran-store";

const WALLET_REPORT_TILES = [
  { title: "New Deposit", sub: "Send Deposit Request", icon: "transaction" as const, action: "deposit" as const },
  { title: "New Withdrawal", sub: "Send Withdrawal Request", icon: "transaction" as const, action: "withdraw" as const },
  { title: "Deposit Amount", sub: "My Deposit History", icon: "orange" as const, action: "history" as const },
  { title: "P2P Amount", sub: "P2P Transfer", icon: "orange" as const, action: "p2p" as const },
  { title: "Withdrawal", sub: "My Withdraw History", icon: "blue" as const, action: "history" as const },
  { title: "All Bet", sub: "All Bet Win/Lose History", icon: "orange" as const, action: "history" as const },
  { title: "Win Bet", sub: "Win Bet History", icon: "blue" as const, action: "history" as const },
  { title: "Trade Commission", sub: "Trade Commission History", icon: "orange" as const, action: "history" as const },
  { title: "Salary Bonus", sub: "Salary Bonus History", icon: "blue" as const, action: "history" as const },
  { title: "Referral Bonus", sub: "Referral Bonus History", icon: "blue" as const, action: "history" as const },
  { title: "Referral Level Bonus", sub: "Referral Level Bonus History", icon: "orange" as const, action: "history" as const },
  { title: "Rescue Bonus", sub: "Rescue Bonus History", icon: "blue" as const, action: "history" as const },
];

export default function WalletPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#1f1f1f]" />}>
      <WalletInner />
    </Suspense>
  );
}

function WalletInner() {
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get("tab");
  const initialTab =
    initialTabParam === "withdraw"
      ? "withdraw"
      : initialTabParam === "p2p"
      ? "p2p"
      : "deposit";

  const [user, setUser] = useState<ZayranUser | null>(null);
  const [guestBalance, setGuestBalance] = useState(10000);
  const [tab, setTab] = useState<"deposit" | "withdraw" | "p2p">(initialTab);
  const [network, setNetwork] = useState<"TRC20" | "BEP20">("TRC20");
  const [amount, setAmount] = useState("500");
  const [targetAddress, setTargetAddress] = useState("TUserTestnet99402ABC123");
  const [p2pUid, setP2pUid] = useState("ZC1002");
  const [notice, setNotice] = useState("");
  const [showFormModal, setShowFormModal] = useState(
    initialTabParam === "deposit" || initialTabParam === "withdraw" || initialTabParam === "p2p"
  );
  const [deposits, setDeposits] = useState<DepositRequestItem[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequestItem[]>([]);

  useEffect(() => {
    if (initialTabParam === "deposit" || initialTabParam === "withdraw" || initialTabParam === "p2p") {
      setTab(initialTabParam);
      setShowFormModal(true);
    }
  }, [initialTabParam]);

  const refresh = () => {
    const store = loadZayranStore();
    const session = getSessionUser();
    setUser(session);
    if (session) {
      setDeposits(store.deposits.filter((d) => d.userId === session.id || d.uid === session.uid));
      setWithdrawals(store.withdrawals.filter((w) => w.userId === session.id || w.uid === session.uid));
    } else {
      try {
        const gb = localStorage.getItem("zayran_guest_balance");
        if (gb && !Number.isNaN(Number(gb))) setGuestBalance(Number(gb));
      } catch {
        // ignore
      }
      setDeposits(store.deposits.slice(0, 3));
      setWithdrawals(store.withdrawals.slice(0, 3));
    }
  };

  useEffect(() => {
    refresh();
    window.addEventListener("zayran-store-change", refresh);
    window.addEventListener("zayran-auth-change", refresh);
    return () => {
      window.removeEventListener("zayran-store-change", refresh);
      window.removeEventListener("zayran-auth-change", refresh);
    };
  }, []);

  const handleSubmit = () => {
    const store = loadZayranStore();
    const amt = Number(amount);
    const activeUser = user || store.users.find((u) => u.role === "PLAYER")!;

    if (tab === "deposit") {
      if (amt < store.platform.minDeposit || amt > store.platform.maxDeposit) {
        setNotice(
          `Deposit must be between ₹${store.platform.minDeposit} and ₹${store.platform.maxDeposit}.`
        );
        return;
      }
      const nextDep: DepositRequestItem = {
        id: `dep-${Date.now().toString().slice(-5)}`,
        userId: activeUser.id,
        uid: activeUser.uid,
        displayName: activeUser.displayName,
        phone: activeUser.phone,
        vipTier: activeUser.vipTier,
        network,
        depositAddress:
          network === "TRC20"
            ? store.platform.trc20TreasuryAddress
            : store.platform.bep20TreasuryAddress,
        amount: amt,
        status: "PENDING",
        isSandbox: true,
        adminNotes: "Submitted via Player Wallet",
        createdAt: new Date().toISOString(),
      };
      saveZayranStore({ ...store, deposits: [nextDep, ...store.deposits] });
      setNotice(`Sandbox ${network} deposit ₹${amt} queued! Approve it in Admin Console.`);
    } else if (tab === "withdraw") {
      if (amt < store.platform.minWithdrawal || amt > store.platform.maxWithdrawal) {
        setNotice(
          `Withdrawal must be between ₹${store.platform.minWithdrawal} and ₹${store.platform.maxWithdrawal}.`
        );
        return;
      }
      if (amt > activeUser.balance) {
        setNotice("Insufficient wallet balance.");
        return;
      }
      const nextWdr: WithdrawalRequestItem = {
        id: `wdr-${Date.now().toString().slice(-5)}`,
        userId: activeUser.id,
        uid: activeUser.uid,
        displayName: activeUser.displayName,
        phone: activeUser.phone,
        vipTier: activeUser.vipTier,
        network,
        targetAddress: targetAddress.trim() || "TUserTestnet99402ABC123",
        amount: amt,
        status: "PENDING",
        isSandbox: true,
        adminNotes: "Submitted via Player Wallet",
        createdAt: new Date().toISOString(),
      };
      saveZayranStore({ ...store, withdrawals: [nextWdr, ...store.withdrawals] });
      setNotice(`Sandbox ${network} withdrawal ₹${amt} queued for Admin approval!`);
    } else {
      if (amt < 10 || amt > activeUser.balance) {
        setNotice("Enter valid P2P amount within your balance.");
        return;
      }
      const recipient = store.users.find((u) => u.uid.toUpperCase() === p2pUid.trim().toUpperCase());
      if (!recipient) {
        setNotice(`Recipient UID ${p2pUid} not found.`);
        return;
      }
      saveZayranStore({
        ...store,
        users: store.users.map((u) => {
          if (u.id === activeUser.id) return { ...u, balance: Number((u.balance - amt).toFixed(2)) };
          if (u.id === recipient.id) return { ...u, balance: Number((u.balance + amt).toFixed(2)) };
          return u;
        }),
      });
      setNotice(`Transferred ₹${amt} ZC to ${recipient.displayName} (${recipient.uid})!`);
    }
  };

  const displayBalance = user ? user.balance : guestBalance;

  return (
    <div className="bg-[#1f1f1f] min-h-screen pb-8">
      {/* Red Wallet Header (matching /User/wallet.php) */}
      <div className="bg-[#e61919] px-4 pt-5 pb-8 text-white text-center space-y-1">
        <div className="w-12 h-12 rounded-2xl bg-amber-400/20 mx-auto flex items-center justify-center">
          <Wallet className="w-7 h-7 text-amber-300" />
        </div>
        <div className="text-3xl font-extrabold tabular-nums">
          ₹{displayBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </div>
        <div className="text-xs opacity-90">Total balance</div>
      </div>

      {/* Rounded White Report Container */}
      <div className="px-3 -mt-4">
        <div className="bg-white rounded-t-3xl rounded-b-2xl p-3.5 shadow-xl space-y-3.5">
          <button
            type="button"
            onClick={() => setShowFormModal(true)}
            className="w-full py-2.5 rounded-full zanthium-orange-gradient text-white font-extrabold text-xs tracking-wide shadow"
          >
            ALL INCOME &amp; DEPOSIT REPORT
          </button>

          {/* 2-Column Teal-Green Cards (#16d9a2 matching wallet.php) */}
          <div className="grid grid-cols-2 gap-2.5">
            {WALLET_REPORT_TILES.map((tile) => (
              <button
                key={tile.title}
                type="button"
                onClick={() => {
                  if (tile.action === "deposit" || tile.action === "withdraw" || tile.action === "p2p") {
                    setTab(tile.action);
                  }
                  setShowFormModal(true);
                }}
                className="bg-[#16d9a2] rounded-xl p-2.5 flex items-center gap-2 text-left text-white shadow-sm active:scale-[0.98] transition"
              >
                <MenuCardIcon variant={tile.icon} />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold leading-tight">{tile.title}</div>
                  <div className="text-[10px] text-white/90 leading-tight mt-0.5">{tile.sub}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Recent Requests */}
          <div className="pt-1 space-y-2 text-[#1e2637]">
            <div className="text-xs font-bold">Recent Deposit &amp; Withdraw Requests</div>
            {[...deposits.slice(0, 2), ...withdrawals.slice(0, 2)].map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold">
                    ₹{item.amount.toLocaleString("en-IN")} ({item.network})
                  </div>
                  <div className="text-[10px] text-slate-400">{item.id}</div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    item.status === "PENDING"
                      ? "bg-amber-100 text-amber-800"
                      : item.status === "REJECTED"
                      ? "bg-rose-100 text-rose-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Deposit / Withdraw / P2P Drawer */}
      {showFormModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowFormModal(false)}
        >
          <div
            className="w-full max-w-[420px] bg-[#292929] rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="zanthium-orange-gradient px-4 py-3 flex items-center justify-between text-white">
              <span className="text-sm font-bold">Wallet Operations (Sandbox)</span>
              <button type="button" onClick={() => setShowFormModal(false)} aria-label="Close modal">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs text-white">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setTab("deposit")}
                  className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 ${
                    tab === "deposit" ? "bg-[#40ad72] text-white" : "bg-[#3A3A3A] text-slate-300"
                  }`}
                >
                  <ArrowDownToLine className="w-3.5 h-3.5" /> Deposit
                </button>
                <button
                  type="button"
                  onClick={() => setTab("withdraw")}
                  className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 ${
                    tab === "withdraw" ? "bg-[#fd565c] text-white" : "bg-[#3A3A3A] text-slate-300"
                  }`}
                >
                  <ArrowUpFromLine className="w-3.5 h-3.5" /> Withdraw
                </button>
                <button
                  type="button"
                  onClick={() => setTab("p2p")}
                  className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1 ${
                    tab === "p2p" ? "bg-[#ff9801] text-white" : "bg-[#3A3A3A] text-slate-300"
                  }`}
                >
                  <Send className="w-3.5 h-3.5" /> P2P
                </button>
              </div>

              {tab !== "p2p" && (
                <div className="flex gap-2">
                  {(["TRC20", "BEP20"] as const).map((net) => (
                    <button
                      key={net}
                      type="button"
                      onClick={() => setNetwork(net)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                        network === net
                          ? "zanthium-orange-gradient text-white"
                          : "bg-[#3A3A3A] text-slate-300"
                      }`}
                    >
                      USDT {net}
                    </button>
                  ))}
                </div>
              )}

              {tab === "p2p" && (
                <input
                  type="text"
                  value={p2pUid}
                  onChange={(e) => setP2pUid(e.target.value)}
                  placeholder="Recipient UID (e.g. ZC1002)"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#3A3A3A] border border-white/10 text-white"
                />
              )}

              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount (ZC)"
                className="w-full px-3 py-2.5 rounded-xl bg-[#3A3A3A] border border-white/10 text-sm font-bold text-white"
              />

              {tab === "withdraw" && (
                <input
                  type="text"
                  value={targetAddress}
                  onChange={(e) => setTargetAddress(e.target.value)}
                  placeholder="Target Testnet Address"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#3A3A3A] border border-white/10 text-xs font-mono text-white"
                />
              )}

              <button
                type="button"
                onClick={handleSubmit}
                className="w-full py-2.5 rounded-full zanthium-orange-gradient text-white font-bold text-xs shadow"
              >
                {tab === "deposit"
                  ? "Submit Sandbox Deposit Request"
                  : tab === "withdraw"
                  ? "Submit Sandbox Withdrawal Request"
                  : "Send P2P Credits"}
              </button>

              {notice && <div className="text-xs text-[#40ad72] font-semibold">{notice}</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
