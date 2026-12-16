"use client";

import React, { useEffect, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, History, RefreshCw } from "lucide-react";
import {
  DepositRequestItem,
  WithdrawalRequestItem,
  ZayranUser,
  getSessionUser,
  loadZayranStore,
  saveZayranStore,
} from "@/lib/zayran-store";

export default function WalletPage() {
  const [user, setUser] = useState<ZayranUser | null>(null);
  const [tab, setTab] = useState<"deposit" | "withdraw">("deposit");
  const [network, setNetwork] = useState<"TRC20" | "BEP20">("TRC20");
  const [amount, setAmount] = useState("500");
  const [targetAddress, setTargetAddress] = useState("TUserTestnet99402ABC123");
  const [notice, setNotice] = useState("");
  const [deposits, setDeposits] = useState<DepositRequestItem[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequestItem[]>([]);

  const refresh = () => {
    const store = loadZayranStore();
    const session = getSessionUser();
    setUser(session);
    if (session) {
      setDeposits(store.deposits.filter((d) => d.userId === session.id || d.uid === session.uid));
      setWithdrawals(store.withdrawals.filter((w) => w.userId === session.id || w.uid === session.uid));
    } else {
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
    } else {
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
    }
  };

  const displayBalance = user ? user.balance : 10000;

  return (
    <div className="space-y-3">
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 py-6 text-white text-center space-y-1">
        <div className="text-xs opacity-90">Total balance</div>
        <div className="text-3xl font-extrabold tabular-nums">
          ₹{displayBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </div>
        <div className="text-[11px] opacity-80">
          {user ? `${user.displayName} (${user.uid})` : "Virtual Demo Credits • USDT Sandbox"}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-4">
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="p-3 rounded-xl bg-[#f7f8ff]">
            <div className="text-lg font-bold text-[#18b660]">100%</div>
            <div className="text-xs font-bold text-[#1e2637] tabular-nums">
              ₹{displayBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-slate-400">Main wallet</div>
          </div>
          <div className="p-3 rounded-xl bg-[#f7f8ff]">
            <div className="text-lg font-bold text-slate-400">0%</div>
            <div className="text-xs font-bold text-[#1e2637]">₹0.00</div>
            <div className="text-[11px] text-slate-400">3rd party wallet</div>
          </div>
        </div>

        <button
          onClick={refresh}
          className="w-full py-2.5 rounded-full daman-gradient text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh wallet balance
        </button>

        <div className="grid grid-cols-4 gap-2 text-center text-[10px] text-slate-600">
          <button
            onClick={() => setTab("deposit")}
            className={`p-2 rounded-xl flex flex-col items-center gap-1 ${
              tab === "deposit" ? "bg-rose-50 border border-[#f95959]/40 font-bold" : "bg-[#f7f8ff]"
            }`}
          >
            <ArrowDownToLine className="w-4 h-4 text-[#f95959]" />
            <span>Deposit</span>
          </button>
          <button
            onClick={() => setTab("withdraw")}
            className={`p-2 rounded-xl flex flex-col items-center gap-1 ${
              tab === "withdraw" ? "bg-sky-50 border border-sky-400/50 font-bold" : "bg-[#f7f8ff]"
            }`}
          >
            <ArrowUpFromLine className="w-4 h-4 text-[#6da7f4]" />
            <span>Withdraw</span>
          </button>
          <div className="p-2 rounded-xl bg-[#f7f8ff] flex flex-col items-center gap-1">
            <History className="w-4 h-4 text-[#ffa82e]" />
            <span>Dep ({deposits.length})</span>
          </div>
          <div className="p-2 rounded-xl bg-[#f7f8ff] flex flex-col items-center gap-1">
            <History className="w-4 h-4 text-[#18b660]" />
            <span>Wdr ({withdrawals.length})</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-[#1e2637]">
          {tab === "deposit" ? "USDT Sandbox Deposit (Testnet)" : "USDT Sandbox Withdrawal"}
        </h2>
        <div className="flex gap-2">
          {(["TRC20", "BEP20"] as const).map((net) => (
            <button
              key={net}
              onClick={() => setNetwork(net)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                network === net ? "daman-gradient text-white" : "bg-[#f7f8ff] text-slate-500"
              }`}
            >
              USDT {net}
            </button>
          ))}
        </div>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount (ZC)"
          className="w-full px-3 py-2 rounded-xl bg-[#f7f8ff] border border-slate-200 text-sm font-bold"
        />
        {tab === "withdraw" && (
          <input
            type="text"
            value={targetAddress}
            onChange={(e) => setTargetAddress(e.target.value)}
            placeholder="Target Testnet Address"
            className="w-full px-3 py-2 rounded-xl bg-[#f7f8ff] border border-slate-200 text-xs font-mono"
          />
        )}
        <button
          onClick={handleSubmit}
          className="w-full py-2.5 rounded-full daman-gradient text-white font-bold text-xs shadow"
        >
          {tab === "deposit" ? "Submit Sandbox Deposit Request" : "Submit Sandbox Withdrawal Request"}
        </button>
        {notice && <div className="text-xs text-[#18b660] font-semibold">{notice}</div>}
      </div>

      {/* Recent Requests */}
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-2">
        <div className="text-xs font-bold text-[#1e2637]">
          Recent {tab === "deposit" ? "Deposit" : "Withdrawal"} Requests
        </div>
        {(tab === "deposit" ? deposits : withdrawals).slice(0, 4).map((item) => (
          <div
            key={item.id}
            className="p-2.5 rounded-xl bg-[#f7f8ff] flex items-center justify-between text-xs"
          >
            <div>
              <div className="font-bold text-[#1e2637]">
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
  );
}
