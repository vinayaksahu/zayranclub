"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Users,
  Percent,
  Trophy,
  Sparkles,
  Gift,
  CalendarCheck,
  Megaphone,
  Plus,
  Trash2,
  Save,
  Copy,
  Check,
} from "lucide-react";
import { PromotionsConfig } from "@/lib/zayran-store";

interface AdminPromotionsSectionProps {
  promotions: PromotionsConfig;
  onSavePromotions: (next: PromotionsConfig) => void;
}

const PROMO_TABS = [
  { id: "activityAward", label: "Activity Award", icon: Award },
  { id: "invitationBonus", label: "Invitation bonus", icon: Users },
  { id: "bettingRebate", label: "Betting rebate", icon: Percent },
  { id: "superJackpot", label: "Super Jackpot", icon: Trophy },
  { id: "inviteWheel", label: "Invite Wheel", icon: Sparkles },
  { id: "gifts", label: "Gifts", icon: Gift },
  { id: "attendanceBonus", label: "Attendance bonus", icon: CalendarCheck },
  { id: "banners", label: "Activity Banners", icon: Megaphone },
] as const;

type PromoTabId = (typeof PROMO_TABS)[number]["id"];

export function AdminPromotionsSection({
  promotions,
  onSavePromotions,
}: AdminPromotionsSectionProps) {
  const [activeTab, setActiveTab] = useState<PromoTabId>("activityAward");
  const [draft, setDraft] = useState<PromotionsConfig>(promotions);
  const [newCode, setNewCode] = useState("");
  const [newCodeAmt, setNewCodeAmt] = useState("250");
  const [newCodeMax, setNewCodeMax] = useState("200");
  const [newCodeExp, setNewCodeExp] = useState("2026-12-31");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    setDraft(promotions);
  }, [promotions]);

  const commit = (next: PromotionsConfig) => {
    setDraft(next);
    onSavePromotions(next);
  };

  const generateRandomCode = () => {
    const code = `ZAY${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    setNewCode(code);
  };

  return (
    <div className="space-y-4">
      {/* Top Status & Save Strip */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Promotions &amp; Bonus Engine
          </h3>
          <p className="text-xs text-slate-500">
            Changes sync directly to the player <code className="text-[#f95959]">/rewards</code>{" "}
            Activity Center
          </p>
        </div>
        <button
          onClick={() => onSavePromotions(draft)}
          className="px-4 py-2.5 rounded-xl daman-gradient text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs min-h-[40px]"
        >
          <Save className="w-4 h-4" /> Save All Promotion Configs
        </button>
      </div>

      {/* Responsive Promo Selector: Horizontal scroll on mobile/tablet, Left Vertical List on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 xl:col-span-3">
          <div className="bg-white rounded-2xl p-2 border border-slate-200/80 shadow-xs flex lg:flex-col gap-1.5 overflow-x-auto">
            {PROMO_TABS.map((t) => {
              const Icon = t.icon;
              const isSelected = activeTab === t.id;
              const enabled =
                t.id === "banners"
                  ? draft.banners.some((b) => b.active)
                  : draft[t.id].enabled;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 shrink-0 lg:w-full min-h-[42px] transition-colors ${
                    isSelected
                      ? "bg-slate-900 text-white"
                      : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <Icon className={`w-4 h-4 ${isSelected ? "text-[#ff9a8e]" : "text-[#f95959]"}`} />
                    {t.label}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      enabled ? "bg-emerald-400" : "bg-slate-300"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail Configurator */}
        <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/80 shadow-xs space-y-5">
          {/* 1. Activity Award */}
          {activeTab === "activityAward" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Activity Award</h4>
                  <p className="text-xs text-slate-500">{draft.activityAward.subtitle}</p>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.activityAward.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        activityAward: { ...draft.activityAward, enabled: e.target.checked },
                      })
                    }
                    className="accent-[#f95959] w-4 h-4"
                  />
                  Module Enabled
                </label>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 text-xs">
                <span className="font-semibold text-slate-700">
                  Auto-credit when wager target is reached
                </span>
                <input
                  type="checkbox"
                  checked={draft.activityAward.autoClaim}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      activityAward: { ...draft.activityAward, autoClaim: e.target.checked },
                    })
                  }
                  className="accent-[#f95959] w-4 h-4"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Milestone Tiers</span>
                  <button
                    onClick={() =>
                      setDraft({
                        ...draft,
                        activityAward: {
                          ...draft.activityAward,
                          tiers: [
                            ...draft.activityAward.tiers,
                            {
                              id: `act-${Date.now()}`,
                              label: "New Daily Wager",
                              targetWager: 25000,
                              reward: 500,
                            },
                          ],
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Tier
                  </button>
                </div>

                {draft.activityAward.tiers.map((tier, idx) => (
                  <div
                    key={tier.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs items-center"
                  >
                    <input
                      type="text"
                      value={tier.label}
                      onChange={(e) => {
                        const tiers = [...draft.activityAward.tiers];
                        tiers[idx] = { ...tier, label: e.target.value };
                        setDraft({ ...draft, activityAward: { ...draft.activityAward, tiers } });
                      }}
                      className="sm:col-span-5 px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-semibold"
                    />
                    <div className="sm:col-span-3 flex items-center gap-1">
                      <span className="text-slate-400">Wager ₹</span>
                      <input
                        type="number"
                        value={tier.targetWager}
                        onChange={(e) => {
                          const tiers = [...draft.activityAward.tiers];
                          tiers[idx] = { ...tier, targetWager: Number(e.target.value) };
                          setDraft({ ...draft, activityAward: { ...draft.activityAward, tiers } });
                        }}
                        className="w-full px-2 py-2 rounded-lg bg-white border border-slate-200 font-bold tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-3 flex items-center gap-1">
                      <span className="text-emerald-600 font-bold">+₹</span>
                      <input
                        type="number"
                        value={tier.reward}
                        onChange={(e) => {
                          const tiers = [...draft.activityAward.tiers];
                          tiers[idx] = { ...tier, reward: Number(e.target.value) };
                          setDraft({ ...draft, activityAward: { ...draft.activityAward, tiers } });
                        }}
                        className="w-full px-2 py-2 rounded-lg bg-white border border-slate-200 font-bold text-emerald-700 tabular-nums"
                      />
                    </div>
                    <button
                      onClick={() => {
                        const tiers = draft.activityAward.tiers.filter((_, i) => i !== idx);
                        setDraft({ ...draft, activityAward: { ...draft.activityAward, tiers } });
                      }}
                      className="sm:col-span-1 p-2 text-rose-500 hover:bg-rose-50 rounded-lg justify-self-end"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Invitation Bonus */}
          {activeTab === "invitationBonus" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Invitation Bonus</h4>
                  <p className="text-xs text-slate-500">{draft.invitationBonus.subtitle}</p>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={draft.invitationBonus.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        invitationBonus: { ...draft.invitationBonus, enabled: e.target.checked },
                      })
                    }
                    className="accent-[#f95959] w-4 h-4"
                  />
                  Module Enabled
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Min Deposit (₹)</label>
                  <input
                    type="number"
                    value={draft.invitationBonus.minQualifiedDeposit}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        invitationBonus: {
                          ...draft.invitationBonus,
                          minQualifiedDeposit: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">L1 Comm %</label>
                  <input
                    type="number"
                    step="0.05"
                    value={draft.invitationBonus.level1CommissionPct}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        invitationBonus: {
                          ...draft.invitationBonus,
                          level1CommissionPct: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">L2 Comm %</label>
                  <input
                    type="number"
                    step="0.05"
                    value={draft.invitationBonus.level2CommissionPct}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        invitationBonus: {
                          ...draft.invitationBonus,
                          level2CommissionPct: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">L3 Comm %</label>
                  <input
                    type="number"
                    step="0.05"
                    value={draft.invitationBonus.level3CommissionPct}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        invitationBonus: {
                          ...draft.invitationBonus,
                          level3CommissionPct: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Invitee Milestone Rewards</span>
                  <button
                    onClick={() =>
                      setDraft({
                        ...draft,
                        invitationBonus: {
                          ...draft.invitationBonus,
                          tiers: [
                            ...draft.invitationBonus.tiers,
                            { id: `inv-${Date.now()}`, invitees: 100, reward: 6999 },
                          ],
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Milestone
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {draft.invitationBonus.tiers.map((t, idx) => (
                    <div
                      key={t.id}
                      className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
                    >
                      <div className="flex-1">
                        <span className="text-[10px] text-slate-400 block">Valid Invitees</span>
                        <input
                          type="number"
                          value={t.invitees}
                          onChange={(e) => {
                            const tiers = [...draft.invitationBonus.tiers];
                            tiers[idx] = { ...t, invitees: Number(e.target.value) };
                            setDraft({ ...draft, invitationBonus: { ...draft.invitationBonus, tiers } });
                          }}
                          className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                        />
                      </div>
                      <div className="flex-1">
                        <span className="text-[10px] text-slate-400 block">Reward (ZC)</span>
                        <input
                          type="number"
                          value={t.reward}
                          onChange={(e) => {
                            const tiers = [...draft.invitationBonus.tiers];
                            tiers[idx] = { ...t, reward: Number(e.target.value) };
                            setDraft({ ...draft, invitationBonus: { ...draft.invitationBonus, tiers } });
                          }}
                          className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-emerald-700"
                        />
                      </div>
                      <button
                        onClick={() => {
                          const tiers = draft.invitationBonus.tiers.filter((_, i) => i !== idx);
                          setDraft({ ...draft, invitationBonus: { ...draft.invitationBonus, tiers } });
                        }}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg mt-3"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. Betting Rebate */}
          {activeTab === "bettingRebate" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Betting Rebate</h4>
                  <p className="text-xs text-slate-500">{draft.bettingRebate.subtitle}</p>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={draft.bettingRebate.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        bettingRebate: { ...draft.bettingRebate, enabled: e.target.checked },
                      })
                    }
                    className="accent-[#f95959] w-4 h-4"
                  />
                  Module Enabled
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Min Daily Wager (₹)</label>
                  <input
                    type="number"
                    value={draft.bettingRebate.minDailyWager}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        bettingRebate: { ...draft.bettingRebate, minDailyWager: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Max Daily Rebate (₹)</label>
                  <input
                    type="number"
                    value={draft.bettingRebate.maxDailyRebate}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        bettingRebate: { ...draft.bettingRebate, maxDailyRebate: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Settlement Mode</label>
                  <select
                    value={draft.bettingRebate.settlementMode}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        bettingRebate: {
                          ...draft.bettingRebate,
                          settlementMode: e.target.value as "INSTANT" | "DAILY_MIDNIGHT",
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                  >
                    <option value="INSTANT">Instant Claim</option>
                    <option value="DAILY_MIDNIGHT">Daily Midnight Auto-Credit</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="font-bold text-slate-700">Game Category Rebate Rates (%)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {draft.bettingRebate.rates.map((r, idx) => (
                    <div
                      key={r.category}
                      className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                    >
                      <span className="font-semibold text-slate-800">{r.category}</span>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          step="0.05"
                          value={r.ratePct}
                          onChange={(e) => {
                            const rates = [...draft.bettingRebate.rates];
                            rates[idx] = { ...r, ratePct: Number(e.target.value) };
                            setDraft({ ...draft, bettingRebate: { ...draft.bettingRebate, rates } });
                          }}
                          className="w-20 px-2 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-right"
                        />
                        <span className="font-bold text-slate-500">%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. Super Jackpot */}
          {activeTab === "superJackpot" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Super Jackpot</h4>
                  <p className="text-xs text-slate-500">{draft.superJackpot.subtitle}</p>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={draft.superJackpot.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        superJackpot: { ...draft.superJackpot, enabled: e.target.checked },
                      })
                    }
                    className="accent-[#f95959] w-4 h-4"
                  />
                  Module Enabled
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Display Pool (₹)</label>
                  <input
                    type="number"
                    value={draft.superJackpot.poolDisplayAmount}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        superJackpot: {
                          ...draft.superJackpot,
                          poolDisplayAmount: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Min Qualifying Bet (₹)</label>
                  <input
                    type="number"
                    value={draft.superJackpot.minBetAmount}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        superJackpot: { ...draft.superJackpot, minBetAmount: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Max Daily Claims</label>
                  <input
                    type="number"
                    value={draft.superJackpot.maxDailyClaims}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        superJackpot: { ...draft.superJackpot, maxDailyClaims: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {draft.superJackpot.tiers.map((t, idx) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                  >
                    <div className="flex-1">
                      <span className="text-[10px] text-slate-400 block">Min Multiplier (x)</span>
                      <input
                        type="number"
                        value={t.minMultiplier}
                        onChange={(e) => {
                          const tiers = [...draft.superJackpot.tiers];
                          tiers[idx] = { ...t, minMultiplier: Number(e.target.value) };
                          setDraft({ ...draft, superJackpot: { ...draft.superJackpot, tiers } });
                        }}
                        className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                    <div className="flex-1">
                      <span className="text-[10px] text-slate-400 block">Jackpot Prize (₹)</span>
                      <input
                        type="number"
                        value={t.reward}
                        onChange={(e) => {
                          const tiers = [...draft.superJackpot.tiers];
                          tiers[idx] = { ...t, reward: Number(e.target.value) };
                          setDraft({ ...draft, superJackpot: { ...draft.superJackpot, tiers } });
                        }}
                        className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-purple-700"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. Invite Wheel */}
          {activeTab === "inviteWheel" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Invite Wheel</h4>
                  <p className="text-xs text-slate-500">{draft.inviteWheel.subtitle}</p>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={draft.inviteWheel.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        inviteWheel: { ...draft.inviteWheel, enabled: e.target.checked },
                      })
                    }
                    className="accent-[#f95959] w-4 h-4"
                  />
                  Module Enabled
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Invites Needed / Spin</label>
                  <input
                    type="number"
                    min="1"
                    value={draft.inviteWheel.invitesPerSpin}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        inviteWheel: { ...draft.inviteWheel, invitesPerSpin: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Daily Spin Cap</label>
                  <input
                    type="number"
                    min="1"
                    value={draft.inviteWheel.dailySpinLimit}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        inviteWheel: { ...draft.inviteWheel, dailySpinLimit: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {draft.inviteWheel.segments.map((seg, idx) => (
                  <div
                    key={seg.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2"
                  >
                    <input
                      type="color"
                      value={seg.color}
                      onChange={(e) => {
                        const segments = [...draft.inviteWheel.segments];
                        segments[idx] = { ...seg, color: e.target.value };
                        setDraft({ ...draft, inviteWheel: { ...draft.inviteWheel, segments } });
                      }}
                      className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent shrink-0"
                    />
                    <input
                      type="text"
                      value={seg.label}
                      onChange={(e) => {
                        const segments = [...draft.inviteWheel.segments];
                        segments[idx] = { ...seg, label: e.target.value };
                        setDraft({ ...draft, inviteWheel: { ...draft.inviteWheel, segments } });
                      }}
                      className="flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                    />
                    <input
                      type="number"
                      value={seg.amount}
                      title="Reward ZC"
                      onChange={(e) => {
                        const segments = [...draft.inviteWheel.segments];
                        segments[idx] = { ...seg, amount: Number(e.target.value) };
                        setDraft({ ...draft, inviteWheel: { ...draft.inviteWheel, segments } });
                      }}
                      className="w-16 px-2 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-emerald-700"
                    />
                    <input
                      type="number"
                      value={seg.weight}
                      title="Weight"
                      onChange={(e) => {
                        const segments = [...draft.inviteWheel.segments];
                        segments[idx] = { ...seg, weight: Number(e.target.value) };
                        setDraft({ ...draft, inviteWheel: { ...draft.inviteWheel, segments } });
                      }}
                      className="w-14 px-2 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-slate-600"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. Gifts (Redemption Codes) */}
          {activeTab === "gifts" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Gifts &amp; Redemption Codes</h4>
                  <p className="text-xs text-slate-500">
                    Active codes work live on <code className="text-[#f95959]">/rewards</code>
                  </p>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={draft.gifts.enabled}
                    onChange={(e) =>
                      setDraft({ ...draft, gifts: { ...draft.gifts, enabled: e.target.checked } })
                    }
                    className="accent-[#f95959] w-4 h-4"
                  />
                  Module Enabled
                </label>
              </div>

              {/* Create Gift Code */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs items-end">
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Gift Code
                  </label>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                      placeholder="ZAYRAN200"
                      className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-mono font-bold uppercase"
                    />
                    <button
                      type="button"
                      onClick={generateRandomCode}
                      className="px-2.5 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 font-bold shrink-0"
                    >
                      Gen
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    value={newCodeAmt}
                    onChange={(e) => setNewCodeAmt(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Max Uses</label>
                  <input
                    type="number"
                    value={newCodeMax}
                    onChange={(e) => setNewCodeMax(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Expires</label>
                  <input
                    type="date"
                    value={newCodeExp}
                    onChange={(e) => setNewCodeExp(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-white border border-slate-200"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const clean = newCode.trim().toUpperCase();
                    if (!clean) return;
                    const next: PromotionsConfig = {
                      ...draft,
                      gifts: {
                        ...draft.gifts,
                        codes: [
                          {
                            code: clean,
                            amount: Number(newCodeAmt) || 100,
                            maxUses: Number(newCodeMax) || 100,
                            usedCount: 0,
                            active: true,
                            expiresAt: newCodeExp || "2026-12-31",
                          },
                          ...draft.gifts.codes.filter((c) => c.code !== clean),
                        ],
                      },
                    };
                    commit(next);
                    setNewCode("");
                  }}
                  className="sm:col-span-2 py-2 rounded-lg daman-gradient text-white font-bold flex items-center justify-center gap-1 min-h-[36px]"
                >
                  <Plus className="w-3.5 h-3.5" /> Create
                </button>
              </div>

              <div className="space-y-2">
                {draft.gifts.codes.map((c, idx) => (
                  <div
                    key={c.code}
                    className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-amber-300 font-mono font-bold">
                        {c.code}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900">₹{c.amount} ZC</div>
                        <div className="text-[11px] text-slate-500">
                          Used {c.usedCount} / {c.maxUses} • Exp {c.expiresAt}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(c.code);
                          setCopiedCode(c.code);
                          setTimeout(() => setCopiedCode(null), 1500);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold flex items-center gap-1"
                      >
                        {copiedCode === c.code ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy
                      </button>
                      <button
                        onClick={() => {
                          const codes = [...draft.gifts.codes];
                          codes[idx] = { ...c, active: !c.active };
                          commit({ ...draft, gifts: { ...draft.gifts, codes } });
                        }}
                        className={`px-2.5 py-1.5 rounded-lg font-bold ${
                          c.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {c.active ? "Active" : "Paused"}
                      </button>
                      <button
                        onClick={() => {
                          const codes = draft.gifts.codes.filter((_, i) => i !== idx);
                          commit({ ...draft, gifts: { ...draft.gifts, codes } });
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. Attendance Bonus */}
          {activeTab === "attendanceBonus" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Attendance Bonus (7-Day Ladder)</h4>
                  <p className="text-xs text-slate-500">{draft.attendanceBonus.subtitle}</p>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={draft.attendanceBonus.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        attendanceBonus: { ...draft.attendanceBonus, enabled: e.target.checked },
                      })
                    }
                    className="accent-[#f95959] w-4 h-4"
                  />
                  Module Enabled
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80 font-semibold">
                  Reset streak if a day is missed
                  <input
                    type="checkbox"
                    checked={draft.attendanceBonus.resetOnMiss}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        attendanceBonus: { ...draft.attendanceBonus, resetOnMiss: e.target.checked },
                      })
                    }
                    className="accent-[#f95959] w-4 h-4"
                  />
                </label>
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="font-semibold">Min Wager Gate (₹)</span>
                  <input
                    type="number"
                    value={draft.attendanceBonus.minWagerRequired}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        attendanceBonus: {
                          ...draft.attendanceBonus,
                          minWagerRequired: Number(e.target.value),
                        },
                      })
                    }
                    className="w-24 px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-bold text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
                {draft.attendanceBonus.days.map((d, idx) => (
                  <div
                    key={d.day}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1.5"
                  >
                    <div className="font-bold text-[#f95959]">Day {d.day}</div>
                    <input
                      type="number"
                      value={d.reward}
                      onChange={(e) => {
                        const days = [...draft.attendanceBonus.days];
                        days[idx] = { ...d, reward: Number(e.target.value) };
                        setDraft({ ...draft, attendanceBonus: { ...draft.attendanceBonus, days } });
                      }}
                      className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-200 font-extrabold text-center tabular-nums"
                    />
                    <div className="text-[10px] text-slate-400">ZC Bonus</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. Activity Banners */}
          {activeTab === "banners" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Activity Banners</h4>
                  <p className="text-xs text-slate-500">
                    Banners displayed at the bottom of the player Activity page
                  </p>
                </div>
                <button
                  onClick={() =>
                    setDraft({
                      ...draft,
                      banners: [
                        ...draft.banners,
                        {
                          id: `b-${Date.now()}`,
                          title: "New Weekend Promo",
                          tag: "EVENT",
                          active: true,
                          rewardText: "Up to ₹1,000 ZC",
                        },
                      ],
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Banner
                </button>
              </div>

              {draft.banners.map((b, idx) => (
                <div
                  key={b.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs items-center"
                >
                  <input
                    type="text"
                    value={b.title}
                    onChange={(e) => {
                      const banners = [...draft.banners];
                      banners[idx] = { ...b, title: e.target.value };
                      setDraft({ ...draft, banners });
                    }}
                    className="sm:col-span-5 px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-bold"
                  />
                  <input
                    type="text"
                    value={b.rewardText}
                    onChange={(e) => {
                      const banners = [...draft.banners];
                      banners[idx] = { ...b, rewardText: e.target.value };
                      setDraft({ ...draft, banners });
                    }}
                    className="sm:col-span-3 px-2.5 py-2 rounded-lg bg-white border border-slate-200"
                  />
                  <input
                    type="text"
                    value={b.tag}
                    onChange={(e) => {
                      const banners = [...draft.banners];
                      banners[idx] = { ...b, tag: e.target.value.toUpperCase() };
                      setDraft({ ...draft, banners });
                    }}
                    className="sm:col-span-2 px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-mono text-center"
                  />
                  <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => {
                        const banners = [...draft.banners];
                        banners[idx] = { ...b, active: !b.active };
                        commit({ ...draft, banners });
                      }}
                      className={`px-2.5 py-1.5 rounded-lg font-bold ${
                        b.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {b.active ? "Live" : "Off"}
                    </button>
                    <button
                      onClick={() => {
                        const banners = draft.banners.filter((_, i) => i !== idx);
                        commit({ ...draft, banners });
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => commit(draft)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" /> Apply Changes Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
