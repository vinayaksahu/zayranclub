"use client";

import React, { useState } from "react";

const adminSections = [
  "Dashboard",
  "Users",
  "User Details",
  "Game Management",
  "Game History",
  "Wallet Management",
  "Deposit Requests",
  "Withdrawal Requests",
  "USDT Transactions",
  "Rewards Management",
  "Referral Management",
  "Business Reports",
  "Promotions",
  "Notifications",
  "Support Tickets",
  "Admin Users",
  "Roles & Permissions",
  "Audit Logs",
  "System Settings",
];

export default function AdminPage() {
  const [active, setActive] = useState("Dashboard");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold gold-text">ZayranClub Admin Console</h1>
          <p className="text-xs text-zinc-400">RBAC Protected • Super Admin / Finance / Support</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
          2FA Enforced • Real-Money Disabled
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {adminSections.map((sec) => (
          <button
            key={sec}
            onClick={() => setActive(sec)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              active === sec
                ? "gold-gradient text-black font-bold"
                : "bg-[#12161f] border border-amber-500/15 text-zinc-400 hover:text-zinc-100"
            }`}
          >
            {sec}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Registered Users", value: "1,248" },
          { label: "Active Users (24h)", value: "342" },
          { label: "Demo Credits Issued", value: "12,480,000 ZC" },
          { label: "Total Game Rounds", value: "42,910" },
        ].map((s) => (
          <div key={s.label} className="p-4 rounded-xl bg-[#12161f] border border-amber-500/15">
            <div className="text-xs text-zinc-400">{s.label}</div>
            <div className="text-xl font-bold text-amber-300 mt-1">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/20">
        <h2 className="text-lg font-bold mb-2">{active}</h2>
        <p className="text-xs text-zinc-400">
          Auditable management view for <span className="text-amber-300">{active}</span>. All
          balance adjustments and sandbox approvals write immutable records to{" "}
          <code>admin_logs</code> and <code>wallet_transactions</code>.
        </p>
      </div>
    </div>
  );
}
