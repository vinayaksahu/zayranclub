"use client";

import React, { useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, History, RefreshCw } from "lucide-react";

export default function WalletPage() {
  const [network, setNetwork] = useState<"TRC20" | "BEP20">("TRC20");
  const [amount, setAmount] = useState("100");
  const [notice, setNotice] = useState("");

  return (
    <div className="space-y-4">
      {/* Total Balance Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#23190d] to-[#12161f] border border-amber-500/30 text-center space-y-1">
        <div className="text-xs text-zinc-400">Total balance</div>
        <div className="text-3xl font-extrabold gold-text">10,000.00 ZC</div>
        <div className="text-[11px] text-amber-400/80">Virtual Demo Credits • USDT Sandbox</div>
      </div>

      {/* Main vs 3rd Party Wallet Breakdown (Reference-matched) */}
      <div className="p-4 rounded-2xl bg-[#12161f] border border-amber-500/20 space-y-4">
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="p-3 rounded-xl bg-[#090b0f] border border-amber-500/15">
            <div className="text-lg font-bold text-amber-300">100%</div>
            <div className="text-xs font-semibold text-zinc-200 mt-0.5">10,000.00 ZC</div>
            <div className="text-[10px] text-zinc-400">Main wallet</div>
          </div>
          <div className="p-3 rounded-xl bg-[#090b0f] border border-white/5">
            <div className="text-lg font-bold text-zinc-400">0%</div>
            <div className="text-xs font-semibold text-zinc-200 mt-0.5">0.00 ZC</div>
            <div className="text-[10px] text-zinc-400">3rd party wallet</div>
          </div>
        </div>

        <button className="w-full py-2.5 rounded-full gold-gradient text-black font-bold text-xs flex items-center justify-center gap-1.5">
          <RefreshCw className="w-3.5 h-3.5" /> Main wallet transfer
        </button>

        <div className="grid grid-cols-4 gap-2 text-center text-[10px] text-zinc-300">
          <div className="p-2 rounded-xl bg-[#090b0f] flex flex-col items-center gap-1">
            <ArrowDownToLine className="w-4 h-4 text-amber-300" />
            <span>Deposit</span>
          </div>
          <div className="p-2 rounded-xl bg-[#090b0f] flex flex-col items-center gap-1">
            <ArrowUpFromLine className="w-4 h-4 text-amber-300" />
            <span>Withdraw</span>
          </div>
          <div className="p-2 rounded-xl bg-[#090b0f] flex flex-col items-center gap-1">
            <History className="w-4 h-4 text-amber-300" />
            <span>Deposit history</span>
          </div>
          <div className="p-2 rounded-xl bg-[#090b0f] flex flex-col items-center gap-1">
            <History className="w-4 h-4 text-amber-300" />
            <span>Withdraw history</span>
          </div>
        </div>
      </div>

      {/* USDT Sandbox Deposit */}
      <div className="p-4 rounded-2xl bg-[#12161f] border border-amber-500/20 space-y-3">
        <h2 className="text-sm font-bold text-amber-300">USDT Sandbox Deposit (Testnet Only)</h2>
        <div className="flex gap-2">
          {(["TRC20", "BEP20"] as const).map((net) => (
            <button
              key={net}
              onClick={() => setNetwork(net)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold ${
                network === net ? "gold-gradient text-black" : "bg-[#090b0f] text-zinc-400"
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
          className="w-full px-3 py-2 rounded-xl bg-[#090b0f] border border-amber-500/25 text-sm"
        />
        <button
          onClick={() =>
            setNotice(`Sandbox ${network} deposit request for ${amount} USDT queued (Testnet only).`)
          }
          className="w-full py-2.5 rounded-xl gold-gradient text-black font-bold text-xs"
        >
          Generate Sandbox Deposit Address
        </button>
        {notice && <div className="text-xs text-emerald-400">{notice}</div>}
      </div>
    </div>
  );
}
