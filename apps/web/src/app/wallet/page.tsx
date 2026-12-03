"use client";

import React, { useState } from "react";

export default function WalletPage() {
  const [network, setNetwork] = useState<"TRC20" | "BEP20">("TRC20");
  const [amount, setAmount] = useState("100");
  const [notice, setNotice] = useState("");

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/25 flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="text-xs text-zinc-400">Non-Redeemable Virtual Credits</div>
          <div className="text-3xl font-extrabold gold-text mt-1">10,000.00 ZC</div>
        </div>
        <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-medium">
          USDT Sandbox / Testnet Mode
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/20 space-y-4">
          <h2 className="text-lg font-bold">USDT Sandbox Deposit Request</h2>
          <div className="flex gap-2">
            {(["TRC20", "BEP20"] as const).map((net) => (
              <button
                key={net}
                onClick={() => setNetwork(net)}
                className={`px-4 py-2 rounded-xl text-xs font-bold ${
                  network === net
                    ? "gold-gradient text-black"
                    : "bg-[#090b0f] border border-white/10 text-zinc-400"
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
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b0f] border border-amber-500/25 text-sm"
            placeholder="Amount (Testnet USDT)"
          />
          <button
            onClick={() =>
              setNotice(`Sandbox ${network} deposit request for ${amount} USDT queued (Testnet only).`)
            }
            className="w-full py-2.5 rounded-xl gold-gradient text-black font-bold text-sm"
          >
            Generate Sandbox Deposit Address
          </button>
          {notice && <div className="text-xs text-emerald-400">{notice}</div>}
        </div>

        <div className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/20 space-y-3">
          <h2 className="text-lg font-bold">Recent Ledger Transactions</h2>
          <div className="space-y-2 text-xs">
            {[
              { id: "TX-9012", type: "DEMO_CREDIT_GRANT", amount: "+10,000.00 ZC", status: "COMPLETED" },
              { id: "TX-9013", type: "GAME_WAGER (Crash)", amount: "-100.00 ZC", status: "COMPLETED" },
              { id: "TX-9014", type: "GAME_PAYOUT (Crash)", amount: "+240.00 ZC", status: "COMPLETED" },
            ].map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[#090b0f] border border-white/5"
              >
                <div>
                  <div className="font-semibold text-zinc-200">{tx.type}</div>
                  <div className="text-zinc-500">{tx.id}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-amber-300">{tx.amount}</div>
                  <div className="text-emerald-400">{tx.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
