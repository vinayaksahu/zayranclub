"use client";

import React, { useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, History, RefreshCw } from "lucide-react";

export default function WalletPage() {
  const [network, setNetwork] = useState<"TRC20" | "BEP20">("TRC20");
  const [amount, setAmount] = useState("100");
  const [notice, setNotice] = useState("");

  return (
    <div className="space-y-3">
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 py-6 text-white text-center space-y-1">
        <div className="text-xs opacity-90">Total balance</div>
        <div className="text-3xl font-extrabold">₹10,000.00</div>
        <div className="text-[11px] opacity-80">Virtual Demo Credits • USDT Sandbox</div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-4">
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="p-3 rounded-xl bg-[#f7f8ff]">
            <div className="text-lg font-bold text-[#18b660]">100%</div>
            <div className="text-xs font-bold text-[#1e2637]">₹10,000.00</div>
            <div className="text-[11px] text-slate-400">Main wallet</div>
          </div>
          <div className="p-3 rounded-xl bg-[#f7f8ff]">
            <div className="text-lg font-bold text-slate-400">0%</div>
            <div className="text-xs font-bold text-[#1e2637]">₹0.00</div>
            <div className="text-[11px] text-slate-400">3rd party wallet</div>
          </div>
        </div>

        <button className="w-full py-2.5 rounded-full daman-gradient text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow">
          <RefreshCw className="w-3.5 h-3.5" /> Main wallet transfer
        </button>

        <div className="grid grid-cols-4 gap-2 text-center text-[10px] text-slate-600">
          <div className="p-2 rounded-xl bg-[#f7f8ff] flex flex-col items-center gap-1">
            <ArrowDownToLine className="w-4 h-4 text-[#f95959]" />
            <span>Deposit</span>
          </div>
          <div className="p-2 rounded-xl bg-[#f7f8ff] flex flex-col items-center gap-1">
            <ArrowUpFromLine className="w-4 h-4 text-[#6da7f4]" />
            <span>Withdraw</span>
          </div>
          <div className="p-2 rounded-xl bg-[#f7f8ff] flex flex-col items-center gap-1">
            <History className="w-4 h-4 text-[#ffa82e]" />
            <span>Deposit history</span>
          </div>
          <div className="p-2 rounded-xl bg-[#f7f8ff] flex flex-col items-center gap-1">
            <History className="w-4 h-4 text-[#18b660]" />
            <span>Withdraw history</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-[#1e2637]">USDT Sandbox Deposit (Testnet)</h2>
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
          className="w-full px-3 py-2 rounded-xl bg-[#f7f8ff] border border-slate-200 text-sm"
        />
        <button
          onClick={() =>
            setNotice(`Sandbox ${network} deposit request for ${amount} USDT queued (Testnet only).`)
          }
          className="w-full py-2.5 rounded-full daman-gradient text-white font-bold text-xs shadow"
        >
          Generate Sandbox Deposit Address
        </button>
        {notice && <div className="text-xs text-[#18b660] font-semibold">{notice}</div>}
      </div>
    </div>
  );
}
