"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  ExternalLink,
  Megaphone,
  Plus,
  Send,
  Ticket,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import { getSessionUser, type ZayranStoreState, type ZayranUser } from "@/lib/zayran-store";
import {
  computeUserReferralSummary,
  computeUserVipInfo,
  getUserExt,
  grantCouponToUsers,
  loadBdgExt,
  pushGlobalNotification,
  saveBdgExt,
  startImpersonatingUser,
  type BdgExtStore,
} from "@/lib/bdg-referral";

interface AdminAgencyHubSectionProps {
  store: ZayranStoreState;
  onNotify: (msg: string) => void;
}

type HubTab = "agents" | "claims" | "coupons" | "notifications" | "banners" | "passes";

export function AdminAgencyHubSection({ store, onNotify }: AdminAgencyHubSectionProps) {
  const [tab, setTab] = useState<HubTab>("agents");
  const [ext, setExt] = useState<BdgExtStore>(() => loadBdgExt());

  // Coupon form
  const [cpnCode, setCpnCode] = useState("BONUS100");
  const [cpnTitle, setCpnTitle] = useState("Special Top-Up Coupon");
  const [cpnAmount, setCpnAmount] = useState("100");
  const [cpnMinDep, setCpnMinDep] = useState("500");
  const [cpnExp, setCpnExp] = useState("2027-12-31");
  const [cpnTarget, setCpnTarget] = useState("ALL");

  // Notification / Announcement form
  const [ntfTab, setNtfTab] = useState<"notification" | "site">("notification");
  const [ntfTarget, setNtfTarget] = useState("ALL");
  const [ntfTitle, setNtfTitle] = useState("");
  const [ntfBody, setNtfBody] = useState("");

  useEffect(() => {
    const sync = () => setExt(loadBdgExt());
    sync();
    window.addEventListener("zayran-bdg-ext-change", sync);
    return () => window.removeEventListener("zayran-bdg-ext-change", sync);
  }, []);

  const agentRows = useMemo(() => {
    return store.users
      .map((u) => {
        const ref = computeUserReferralSummary(store, u);
        const vip = computeUserVipInfo(Number(u.totalWager || 0));
        const uExt = getUserExt(ext, u.id);
        return { user: u, ref, vip, uExt };
      })
      .sort((a, b) => b.ref.totalCommission - a.ref.totalCommission || b.ref.team.registers - a.ref.team.registers);
  }, [store, ext]);

  const openPortal = (target: ZayranUser) => {
    const current = getSessionUser();
    startImpersonatingUser(current || { ...target, role: "ADMIN", displayName: "Admin" }, target);
    window.location.href = "/main";
  };

  const handleGrantCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = cpnCode.trim().toUpperCase();
    if (!clean) return;
    const template = {
      code: clean,
      title: cpnTitle.trim() || "Top-Up Coupon",
      amount: Number(cpnAmount) || 50,
      minDeposit: Number(cpnMinDep) || 500,
      expiresAt: cpnExp || "2027-12-31",
    };

    const currentExt = loadBdgExt();
    saveBdgExt({
      ...currentExt,
      couponTemplates: [template, ...currentExt.couponTemplates.filter((c) => c.code !== clean)],
    });

    const targetIds = cpnTarget === "ALL" ? store.users.map((u) => u.id) : [cpnTarget];
    grantCouponToUsers(targetIds, template);
    setExt(loadBdgExt());
    onNotify(`Coupon ${clean} granted to ${cpnTarget === "ALL" ? "all users" : "selected user"}!`);
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ntfTitle.trim() || !ntfBody.trim()) return;
    const targetIds =
      ntfTab === "site" || ntfTarget === "ALL"
        ? store.users.map((u) => u.id)
        : [ntfTarget];
    pushGlobalNotification(targetIds, {
      tab: ntfTab,
      title: ntfTitle.trim(),
      body: ntfBody.trim(),
    });
    setNtfTitle("");
    setNtfBody("");
    setExt(loadBdgExt());
    onNotify(ntfTab === "site" ? "Site announcement published!" : "Notification delivered!");
  };

  const toggleBanner = (id: string) => {
    const next: BdgExtStore = {
      ...ext,
      eventBanners: ext.eventBanners.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
    };
    saveBdgExt(next);
    setExt(next);
    onNotify("Event banner updated.");
  };

  const updatePassTier = (id: string, patch: Partial<BdgExtStore["weeklyPassTiers"][number]>) => {
    const next: BdgExtStore = {
      ...ext,
      weeklyPassTiers: ext.weeklyPassTiers.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    };
    saveBdgExt(next);
    setExt(next);
    onNotify("Weekly Pass tier saved.");
  };

  const removeAnnouncement = (id: string) => {
    const next: BdgExtStore = {
      ...ext,
      siteAnnouncements: ext.siteAnnouncements.filter((a) => a.id !== id),
    };
    saveBdgExt(next);
    setExt(next);
    onNotify("Announcement removed.");
  };

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="bg-white rounded-2xl p-2 border border-slate-200/80 shadow-xs flex flex-wrap gap-1.5">
        {(
          [
            { id: "agents", label: "Agency & TOP20", icon: Users },
            { id: "claims", label: `Claims Feed (${ext.claimLogs.length})`, icon: Trophy },
            { id: "coupons", label: "Top-Up Coupons", icon: Ticket },
            { id: "notifications", label: "Notifications & Site News", icon: Bell },
            { id: "banners", label: "12 Activity Banners", icon: Megaphone },
            { id: "passes", label: "Weekly Pass Config", icon: Plus },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[38px] ${
                tab === t.id ? "daman-gradient text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. AGENCY OVERVIEW & TOP20 */}
      {tab === "agents" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              All Agents — 6-Tier Team, Business, Safe &amp; VIP Tracker
            </h3>
            <span className="text-xs text-slate-500">{agentRows.length} members</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500">
                  <th className="py-2.5 px-3">User / UID</th>
                  <th className="py-2.5 px-3">Agency / VIP</th>
                  <th className="py-2.5 px-3">Direct / Team</th>
                  <th className="py-2.5 px-3">Team Deposit</th>
                  <th className="py-2.5 px-3">Commission</th>
                  <th className="py-2.5 px-3">Safe / Streak</th>
                  <th className="py-2.5 px-3 text-right">Portal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {agentRows.slice(0, 40).map(({ user, ref, vip, uExt }) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-900">{user.displayName}</div>
                      <div className="font-mono text-[10.5px] text-slate-500">
                        UID:{user.uid} · Code: {user.referralCode}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[10px] mr-1">
                        {ref.agencyLevel.level}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                        {vip.current.name}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold">
                      {ref.direct.registers} / {ref.team.registers}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-emerald-700">
                      ₹{ref.team.depositAmount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-indigo-700">
                      ₹{ref.totalCommission.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-[11px]">
                      Safe: ₹{uExt.safeBalance.toFixed(0)} · Day {uExt.attendanceStreak}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => openPortal(user)}
                        className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold text-[10.5px] inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> Portal
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. GLOBAL CLAIMS & ACTIVITY FEED */}
      {tab === "claims" && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">
            Live Claims &amp; Activity Log (Invitation Bonus, Weekly Pass, Attendance, Rebate, Gifts, Safe)
          </h3>
          {ext.claimLogs.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No player bonus / activity claims logged yet.
            </div>
          ) : (
            <div className="space-y-2 max-h-[520px] overflow-y-auto">
              {ext.claimLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-mono text-[10px] font-bold mr-2">
                      {log.kind}
                    </span>
                    <strong className="text-slate-900">{log.displayName}</strong>{" "}
                    <span className="text-slate-500 font-mono">(UID:{log.uid})</span>
                    <div className="text-[11px] text-slate-600 mt-0.5">{log.label}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-emerald-700">₹{log.amount.toFixed(2)}</div>
                    <div className="text-[10px] text-slate-400">{log.createdAt.replace("T", " ").slice(0, 19)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. TOP-UP COUPONS MANAGER */}
      {tab === "coupons" && (
        <div className="space-y-4">
          <form onSubmit={handleGrantCoupon} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Create &amp; Grant Top-Up Coupon</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input value={cpnCode} onChange={(e) => setCpnCode(e.target.value.toUpperCase())} placeholder="Code (e.g. BONUS100)" className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold uppercase" />
              <input value={cpnTitle} onChange={(e) => setCpnTitle(e.target.value)} placeholder="Coupon title" className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
              <select value={cpnTarget} onChange={(e) => setCpnTarget(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
                <option value="ALL">Grant to ALL Users</option>
                {store.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName} (UID:{u.uid})
                  </option>
                ))}
              </select>
              <input type="number" value={cpnAmount} onChange={(e) => setCpnAmount(e.target.value)} placeholder="Amount (₹)" className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold" />
              <input type="number" value={cpnMinDep} onChange={(e) => setCpnMinDep(e.target.value)} placeholder="Min Deposit (₹)" className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
              <input type="date" value={cpnExp} onChange={(e) => setCpnExp(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl daman-gradient text-white font-bold">
              Save Template &amp; Grant Coupon
            </button>
          </form>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2">
            <h4 className="text-xs font-bold text-slate-700">Active Coupon Templates (Redeemable in Gifts)</h4>
            {ext.couponTemplates.map((c) => (
              <div key={c.code} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
                <div>
                  <span className="font-mono font-bold text-[#f95959] mr-2">{c.code}</span>
                  <span className="font-semibold">{c.title}</span>
                  <span className="text-slate-500 ml-2">Min ₹{c.minDeposit} · Exp {c.expiresAt}</span>
                </div>
                <span className="font-bold text-emerald-700">₹{c.amount}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. NOTIFICATIONS & ANNOUNCEMENTS */}
      {tab === "notifications" && (
        <div className="space-y-4">
          <form onSubmit={handleSendNotification} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Send Notification / Publish Announcement</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select value={ntfTab} onChange={(e) => setNtfTab(e.target.value as typeof ntfTab)} className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold">
                <option value="notification">Direct Notification Inbox</option>
                <option value="site">Site Announcement (Information Tab)</option>
              </select>
              {ntfTab === "notification" && (
                <select value={ntfTarget} onChange={(e) => setNtfTarget(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
                  <option value="ALL">Broadcast to ALL Users</option>
                  {store.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.displayName} (UID:{u.uid})
                    </option>
                  ))}
                </select>
              )}
            </div>
            <input required value={ntfTitle} onChange={(e) => setNtfTitle(e.target.value)} placeholder="Title" className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold" />
            <textarea required rows={3} value={ntfBody} onChange={(e) => setNtfBody(e.target.value)} placeholder="Message body..." className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
            <button type="submit" className="px-4 py-2 rounded-xl daman-gradient text-white font-bold inline-flex items-center gap-1.5">
              <Send className="w-3.5 h-3.5" /> Send Now
            </button>
          </form>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2">
            <h4 className="text-xs font-bold text-slate-700">Published Site Announcements</h4>
            {ext.siteAnnouncements.map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-start gap-2 text-xs">
                <div>
                  <div className="font-bold text-slate-900">{a.title}</div>
                  <div className="text-slate-600 mt-0.5">{a.body}</div>
                </div>
                <button type="button" onClick={() => removeAnnouncement(a.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. 12 EVENT BANNERS */}
      {tab === "banners" && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900">
            Activity Event Banners ({ext.eventBanners.filter((b) => b.active).length}/{ext.eventBanners.length} Live)
          </h3>
          {ext.eventBanners.map((b) => (
            <div key={b.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <div className="font-bold text-slate-900 truncate">{b.title}</div>
                <div className="text-[11px] text-slate-500">
                  {b.tag} · {b.dateRange}
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleBanner(b.id)}
                className={`px-3 py-1.5 rounded-lg font-bold shrink-0 ${
                  b.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"
                }`}
              >
                {b.active ? "Live" : "Hidden"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 6. WEEKLY PASS CONFIG */}
      {tab === "passes" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ext.weeklyPassTiers.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="font-bold text-sm text-slate-900">{p.name}</span>
                <button
                  type="button"
                  onClick={() => updatePassTier(p.id, { enabled: !p.enabled })}
                  className={`px-2.5 py-1 rounded-lg font-bold ${p.enabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}
                >
                  {p.enabled ? "Enabled" : "Disabled"}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-500">Price (₹)</label>
                  <input type="number" defaultValue={p.price} onBlur={(e) => updatePassTier(p.id, { price: Number(e.target.value) })} className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-bold" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500">Instant Cashback (₹)</label>
                  <input type="number" defaultValue={p.instantCashback} onBlur={(e) => updatePassTier(p.id, { instantCashback: Number(e.target.value) })} className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-bold" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500">Daily Reward (₹)</label>
                  <input type="number" defaultValue={p.dailyReward} onBlur={(e) => updatePassTier(p.id, { dailyReward: Number(e.target.value) })} className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-bold" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500">Days</label>
                  <input type="number" defaultValue={p.days} onBlur={(e) => updatePassTier(p.id, { days: Number(e.target.value) })} className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-bold" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
