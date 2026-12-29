"use client";

import React, { useEffect, useState } from "react";
import {
  Settings,
  Wallet,
  Sparkles,
  ShieldCheck,
  Save,
  RotateCcw,
  Plus,
  Trash2,
} from "lucide-react";
import { PlatformConfig, PopupConfig } from "@/lib/zayran-store";

interface AdminSettingsSectionProps {
  platform: PlatformConfig;
  popup: PopupConfig;
  isRoot?: boolean;
  onSaveSettings: (platform: PlatformConfig, popup: PopupConfig) => void;
  onResetDemoData: () => void;
}

const SETTINGS_TABS = [
  { id: "platform", label: "Platform & Safety", icon: Settings },
  { id: "payments", label: "Deposit & Withdraw Limits", icon: Wallet },
  { id: "popup", label: "Entry Popup Config", icon: Sparkles },
  { id: "security", label: "Security & RBAC", icon: ShieldCheck },
] as const;

type SettingsTabId = (typeof SETTINGS_TABS)[number]["id"];

export function AdminSettingsSection({
  platform,
  popup,
  isRoot = false,
  onSaveSettings,
  onResetDemoData,
}: AdminSettingsSectionProps) {
  const [tab, setTab] = useState<SettingsTabId>("platform");
  const [pDraft, setPDraft] = useState<PlatformConfig>(platform);
  const [popDraft, setPopDraft] = useState<PopupConfig>(popup);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setPDraft(platform);
  }, [platform]);

  useEffect(() => {
    setPopDraft(popup);
  }, [popup]);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    localStorage.removeItem("zayran_popup_hidden_today");
    onSaveSettings(pDraft, popDraft);
  };

  return (
    <div className="space-y-4">
      {/* Tab Bar */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {SETTINGS_TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 min-h-[40px] ${
                  tab === t.id
                    ? "daman-gradient text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => handleSave()}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 min-h-[40px]"
        >
          <Save className="w-4 h-4" /> Save All Configs
        </button>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/80 shadow-xs space-y-5 text-xs">
        {tab === "platform" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Platform Name</label>
                <input
                  type="text"
                  value={pDraft.platformName}
                  onChange={(e) => setPDraft({ ...pDraft, platformName: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Currency Symbol / Code</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={pDraft.currencySymbol}
                    onChange={(e) => setPDraft({ ...pDraft, currencySymbol: e.target.value })}
                    className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                  <input
                    type="text"
                    value={pDraft.currencyCode}
                    onChange={(e) => setPDraft({ ...pDraft, currencyCode: e.target.value })}
                    className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Default Welcome Bonus (ZC)
                </label>
                <input
                  type="number"
                  value={pDraft.defaultWelcomeBonus}
                  onChange={(e) =>
                    setPDraft({ ...pDraft, defaultWelcomeBonus: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Home &amp; Game Marquee Announcement
                </label>
                <input
                  type="text"
                  value={pDraft.marqueeAnnouncement}
                  onChange={(e) => setPDraft({ ...pDraft, marqueeAnnouncement: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">24/7 Support Handle</label>
                <input
                  type="text"
                  value={pDraft.supportHandle}
                  onChange={(e) => setPDraft({ ...pDraft, supportHandle: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2 font-semibold cursor-pointer">
                <span>Allow New Registrations</span>
                <input
                  type="checkbox"
                  checked={pDraft.allowRegistrations}
                  onChange={(e) => setPDraft({ ...pDraft, allowRegistrations: e.target.checked })}
                  className="accent-[#f95959] w-4 h-4"
                />
              </label>
              <label className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2 font-semibold cursor-pointer">
                <span>Require Invite Code on Signup</span>
                <input
                  type="checkbox"
                  checked={pDraft.requireInviteCode}
                  onChange={(e) => setPDraft({ ...pDraft, requireInviteCode: e.target.checked })}
                  className="accent-[#f95959] w-4 h-4"
                />
              </label>
              <label className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-2 font-bold text-rose-800 cursor-pointer">
                <span>Global Maintenance Mode</span>
                <input
                  type="checkbox"
                  checked={pDraft.maintenanceMode}
                  onChange={(e) => setPDraft({ ...pDraft, maintenanceMode: e.target.checked })}
                  className="accent-rose-600 w-4 h-4"
                />
              </label>
            </div>

            {pDraft.maintenanceMode && (
              <div>
                <label className="block font-bold text-rose-700 mb-1">Maintenance Notice Message</label>
                <input
                  type="text"
                  value={pDraft.maintenanceMessage}
                  onChange={(e) => setPDraft({ ...pDraft, maintenanceMessage: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900"
                />
              </div>
            )}

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="font-bold text-amber-900">Environment &amp; Compliance Flags</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                <div className="p-2.5 rounded-xl bg-white border border-amber-200/70">
                  <div className="text-slate-500">ENABLE_REAL_MONEY_GAMING</div>
                  <div className="font-extrabold text-rose-600 mt-0.5">
                    {String(pDraft.enableRealMoneyGaming).toUpperCase()}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-amber-200/70">
                  <div className="text-slate-500">ENABLE_PRODUCTION_USDT</div>
                  <div className="font-extrabold text-rose-600 mt-0.5">
                    {String(pDraft.enableProductionUsdt).toUpperCase()}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-amber-200/70">
                  <div className="text-slate-500">USDT_NETWORK_MODE</div>
                  <div className="font-extrabold text-emerald-700 mt-0.5">
                    {pDraft.usdtNetworkMode}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "payments" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Min Deposit (ZC)</label>
                <input
                  type="number"
                  value={pDraft.minDeposit}
                  onChange={(e) => setPDraft({ ...pDraft, minDeposit: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Max Deposit (ZC)</label>
                <input
                  type="number"
                  value={pDraft.maxDeposit}
                  onChange={(e) => setPDraft({ ...pDraft, maxDeposit: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Daily Deposit Limit</label>
                <input
                  type="number"
                  value={pDraft.dailyDepositLimit}
                  onChange={(e) =>
                    setPDraft({ ...pDraft, dailyDepositLimit: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Min Withdrawal (ZC)</label>
                <input
                  type="number"
                  value={pDraft.minWithdrawal}
                  onChange={(e) => setPDraft({ ...pDraft, minWithdrawal: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Max Withdrawal (ZC)</label>
                <input
                  type="number"
                  value={pDraft.maxWithdrawal}
                  onChange={(e) => setPDraft({ ...pDraft, maxWithdrawal: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  High-Risk Alert Threshold (ZC)
                </label>
                <input
                  type="number"
                  value={pDraft.highRiskWithdrawalThreshold}
                  onChange={(e) =>
                    setPDraft({ ...pDraft, highRiskWithdrawalThreshold: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-amber-700"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Daily Withdraw Count Limit
                </label>
                <input
                  type="number"
                  value={pDraft.dailyWithdrawalCountLimit}
                  onChange={(e) =>
                    setPDraft({ ...pDraft, dailyWithdrawalCountLimit: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Withdrawal Fee (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={pDraft.withdrawalFeePercent}
                  onChange={(e) =>
                    setPDraft({ ...pDraft, withdrawalFeePercent: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Sandbox TRC20 Treasury Address
                </label>
                <input
                  type="text"
                  value={pDraft.trc20TreasuryAddress}
                  onChange={(e) => setPDraft({ ...pDraft, trc20TreasuryAddress: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Sandbox BEP20 Treasury Address
                </label>
                <input
                  type="text"
                  value={pDraft.bep20TreasuryAddress}
                  onChange={(e) => setPDraft({ ...pDraft, bep20TreasuryAddress: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "popup" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-3.5">
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-bold cursor-pointer">
                <span>Enable Home Entry Deposit Popup</span>
                <input
                  type="checkbox"
                  checked={popDraft.enabled}
                  onChange={(e) => setPopDraft({ ...popDraft, enabled: e.target.checked })}
                  className="accent-[#f95959] w-4 h-4"
                />
              </label>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Popup Title</label>
                <input
                  type="text"
                  value={popDraft.title}
                  onChange={(e) => setPopDraft({ ...popDraft, title: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Popup Subtitle</label>
                <input
                  type="text"
                  value={popDraft.subtitle}
                  onChange={(e) => setPopDraft({ ...popDraft, subtitle: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">CTA Button Text</label>
                <input
                  type="text"
                  value={popDraft.ctaText}
                  onChange={(e) => setPopDraft({ ...popDraft, ctaText: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                />
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between font-bold text-slate-700">
                  <span>Deposit Bonus Tiers</span>
                  <button
                    type="button"
                    onClick={() =>
                      setPopDraft({
                        ...popDraft,
                        tiers: [...popDraft.tiers, { deposit: 10000, bonus: 1000 }],
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tier
                  </button>
                </div>
                {popDraft.tiers.map((tier, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="number"
                      value={tier.deposit}
                      onChange={(e) => {
                        const tiers = [...popDraft.tiers];
                        tiers[idx] = { ...tier, deposit: Number(e.target.value) };
                        setPopDraft({ ...popDraft, tiers });
                      }}
                      className="flex-1 px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 font-bold"
                    />
                    <span className="text-slate-400">→ +₹</span>
                    <input
                      type="number"
                      value={tier.bonus}
                      onChange={(e) => {
                        const tiers = [...popDraft.tiers];
                        tiers[idx] = { ...tier, bonus: Number(e.target.value) };
                        setPopDraft({ ...popDraft, tiers });
                      }}
                      className="flex-1 px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 font-bold text-emerald-700"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPopDraft({
                          ...popDraft,
                          tiers: popDraft.tiers.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Popup Preview */}
            <div className="lg:col-span-5 bg-slate-900/5 rounded-2xl p-4 flex items-center justify-center">
              <div className="w-full max-w-[300px] bg-white rounded-3xl overflow-hidden shadow-lg border border-slate-200">
                <div className="daman-gradient p-4 text-white text-center">
                  <div className="text-sm font-extrabold">{popDraft.title}</div>
                  <div className="text-[11px] opacity-90 mt-0.5">{popDraft.subtitle}</div>
                </div>
                <div className="p-3 space-y-1.5">
                  {popDraft.tiers.map((t, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2 rounded-xl bg-[#f7f8ff] text-[11px]"
                    >
                      <div>
                        <div className="font-bold">First deposit ₹{t.deposit.toLocaleString("en-IN")}</div>
                        <div className="text-[#f95959] font-semibold">Bonus +₹{t.bonus}</div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full daman-gradient text-white font-bold text-[10px]">
                        {popDraft.ctaText}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "security" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between font-bold cursor-pointer">
                <span>Enforce Admin 2FA</span>
                <input
                  type="checkbox"
                  checked={pDraft.require2faForAdmin}
                  onChange={(e) => setPDraft({ ...pDraft, require2faForAdmin: e.target.checked })}
                  className="accent-[#f95959] w-4 h-4"
                />
              </label>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Session Timeout (mins)</label>
                <input
                  type="number"
                  value={pDraft.sessionTimeoutMinutes}
                  onChange={(e) =>
                    setPDraft({ ...pDraft, sessionTimeoutMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">API Rate Limit (req/min)</label>
                <input
                  type="number"
                  value={pDraft.rateLimitPerMinute}
                  onChange={(e) =>
                    setPDraft({ ...pDraft, rateLimitPerMinute: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                />
              </div>
            </div>

            {/* RBAC Roles Matrix */}
            <div className="space-y-2">
              <div className="font-bold text-slate-800">RBAC Roles &amp; Permissions Matrix</div>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500">
                      <th className="py-2.5 px-3">Role</th>
                      <th className="py-2.5 px-3">Users &amp; Bans</th>
                      <th className="py-2.5 px-3">Deposits / Withdrawals</th>
                      <th className="py-2.5 px-3">Games &amp; RTP</th>
                      <th className="py-2.5 px-3">Promos &amp; Settings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ...(isRoot
                        ? [{ role: "SUPER_ROOT_ADMIN", u: "Full (All Teams)", f: "Full", g: "Full", s: "Full + Teams" }]
                        : []),
                      { role: "ADMIN", u: "Full (Team)", f: "View + Approve", g: "Full", s: "Full" },
                      { role: "FINANCE_ADMIN", u: "Wallet Adjust", f: "Full", g: "View", s: "Limits" },
                      { role: "SUPPORT_ADMIN", u: "Status & Tickets", f: "View", g: "View", s: "None" },
                    ].map((r) => (
                      <tr key={r.role}>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{r.role}</td>
                        <td className="py-2.5 px-3 text-emerald-700 font-semibold">{r.u}</td>
                        <td className="py-2.5 px-3 text-emerald-700 font-semibold">{r.f}</td>
                        <td className="py-2.5 px-3 text-slate-700">{r.g}</td>
                        <td className="py-2.5 px-3 text-slate-700">{r.s}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Demo Reset */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900">Reset Local Demo Workspace</div>
                <div className="text-[11px] text-slate-500">
                  Restores original 10 dummy users, 3 admin accounts, games, and default configs.
                </div>
              </div>
              {confirmReset ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoData();
                      setConfirmReset(false);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-600 text-white font-bold"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 font-bold"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
                </button>
              )}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl daman-gradient text-white font-bold text-xs shadow-xs"
          >
            Save Configuration Changes
          </button>
        </div>
      </form>
    </div>
  );
}
