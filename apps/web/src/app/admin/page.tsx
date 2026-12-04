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
  "Popup Settings",
  "System Settings",
];

export default function AdminPage() {
  const [active, setActive] = useState("Dashboard");
  const [popupEnabled, setPopupEnabled] = useState(true);
  const [popupTitle, setPopupTitle] = useState("Extra First Deposit Bonus");
  const [popupSubtitle, setPopupSubtitle] = useState(
    "Welcome to ZayranClub Demo! Claim bonus tiers on your virtual wallet."
  );
  const [popupCta, setPopupCta] = useState("Deposit");
  const [savedMsg, setSavedMsg] = useState("");

  const savePopupSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(
      "zayran_popup_settings",
      JSON.stringify({
        enabled: popupEnabled,
        title: popupTitle,
        subtitle: popupSubtitle,
        ctaText: popupCta,
      })
    );
    localStorage.removeItem("zayran_popup_hidden_today");
    setSavedMsg("Popup settings saved! Refresh Home to preview.");
  };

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
        {active === "Popup Settings" ? (
          <form onSubmit={savePopupSettings} className="space-y-3 max-w-md text-xs">
            <label className="flex items-center gap-2 text-zinc-200 font-semibold">
              <input
                type="checkbox"
                checked={popupEnabled}
                onChange={(e) => setPopupEnabled(e.target.checked)}
                className="accent-amber-400"
              />
              Enable Dashboard Entry Popup
            </label>
            <div>
              <label className="block text-zinc-400 mb-1">Popup Title</label>
              <input
                type="text"
                value={popupTitle}
                onChange={(e) => setPopupTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#090b0f] border border-amber-500/25 text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Popup Subtitle</label>
              <input
                type="text"
                value={popupSubtitle}
                onChange={(e) => setPopupSubtitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#090b0f] border border-amber-500/25 text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">CTA Button Text</label>
              <input
                type="text"
                value={popupCta}
                onChange={(e) => setPopupCta(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#090b0f] border border-amber-500/25 text-zinc-100"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl gold-gradient text-black font-bold"
            >
              Save Popup Settings
            </button>
            {savedMsg && <div className="text-emerald-400 font-semibold">{savedMsg}</div>}
          </form>
        ) : (
          <p className="text-xs text-zinc-400">
            Auditable management view for <span className="text-amber-300">{active}</span>. All
            balance adjustments and sandbox approvals write immutable records to{" "}
            <code>admin_logs</code> and <code>wallet_transactions</code>.
          </p>
        )}
      </div>
    </div>
  );
}
