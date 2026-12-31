"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  BarChart3,
  BookOpen,
  Check,
  ChevronRight,
  Coins,
  Copy,
  Headphones,
  Percent,
  Share2,
  Users,
  X,
} from "lucide-react";
import { getSessionUser, loadZayranStore, type ZayranStoreState, type ZayranUser } from "@/lib/zayran-store";
import { PORTAL_PATHS } from "@/lib/portal-paths";
import {
  BDG_AGENCY_LEVELS,
  BDG_INVITATION_BONUS_TIERS,
  BDG_PROMOTION_RULES,
  BDG_REBATE_CATEGORIES,
  BDG_REBATE_TABLE,
  computeUserReferralSummary,
  type BdgRebateCategory,
} from "@/lib/bdg-referral";

type PromoModal =
  | null
  | "New subordinates"
  | "Partner rewards"
  | "Subordinate data"
  | "Commission detail"
  | "Invitation rules"
  | "Agent line customer service"
  | "Rebate ratio"
  | "Share invite";

export function PromotionView() {
  const [user, setUser] = useState<ZayranUser | null>(null);
  const [store, setStore] = useState<ZayranStoreState | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [modal, setModal] = useState<PromoModal>(null);
  const [rebateCat, setRebateCat] = useState<BdgRebateCategory>("Lottery");
  const [newSubFilter, setNewSubFilter] = useState<"today" | "yesterday" | "month">("today");
  const [subSearch, setSubSearch] = useState("");
  const [subTier, setSubTier] = useState("ALL");
  const [subDate, setSubDate] = useState("");

  useEffect(() => {
    const sync = () => {
      try {
        setStore(loadZayranStore());
        setUser(getSessionUser());
      } catch {
        // ignore
      }
    };
    sync();
    window.addEventListener("zayran-auth-change", sync);
    window.addEventListener("zayran-store-change", sync);
    return () => {
      window.removeEventListener("zayran-auth-change", sync);
      window.removeEventListener("zayran-store-change", sync);
    };
  }, []);

  const inviteCode = user?.referralCode || "ZT88733";
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${PORTAL_PATHS.memberRegister}?code=${encodeURIComponent(inviteCode)}`
      : `https://zayranclub.pages.dev${PORTAL_PATHS.memberRegister}?code=${encodeURIComponent(inviteCode)}`;

  const summary = useMemo(() => {
    if (!store) return computeUserReferralSummary({ users: [], deposits: [] } as unknown as ZayranStoreState, null);
    return computeUserReferralSummary(store, user);
  }, [store, user]);

  const filteredSubs = useMemo(() => {
    return summary.subordinates.filter((s) => {
      if (subTier !== "ALL" && s.tier !== Number(subTier)) return false;
      if (subDate && !s.user.createdAt.startsWith(subDate)) return false;
      if (subSearch.trim()) {
        const q = subSearch.trim().toLowerCase();
        if (!s.user.uid.toLowerCase().includes(q) && !s.user.displayName.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [summary.subordinates, subSearch, subTier, subDate]);

  const newSubs = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const yest = new Date(now);
    yest.setUTCDate(now.getUTCDate() - 1);
    const yestStr = yest.toISOString().slice(0, 10);
    const monthStr = now.toISOString().slice(0, 7);

    return summary.subordinates.filter((s) => {
      const d = s.user.createdAt.slice(0, 10);
      if (newSubFilter === "today") return d === todayStr;
      if (newSubFilter === "yesterday") return d === yestStr;
      return d.startsWith(monthStr);
    });
  }, [summary.subordinates, newSubFilter]);

  const copyText = (text: string, which: "link" | "code") => {
    navigator.clipboard?.writeText(text);
    if (which === "link") {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-6">
      {/* White Header */}
      <header className="sticky top-0 z-[101] h-[49px] bg-white px-3 flex items-center justify-between shadow-[0_1px_0_rgba(0,0,0,0.03)]">
        <div className="w-8" />
        <h1 className="text-[18px] font-medium text-[#1e2637]">Agency</h1>
        <button
          type="button"
          onClick={() => setModal("New subordinates")}
          className="w-8 h-8 flex items-center justify-center text-[#f95959]"
          aria-label="New subordinates"
        >
          <Users className="w-5 h-5" />
        </button>
      </header>

      {/* Coral Hero Commission Section */}
      <section
        className="relative px-3 pt-6 pb-[74px] text-white text-center"
        style={{
          backgroundImage:
            "url(/daman/ui/promotion-bg.png), linear-gradient(90deg, #f95959 0%, #ff9a8e 100%)",
          backgroundSize: "cover, cover",
          backgroundPosition: "center, center",
        }}
      >
        <div className="text-[28px] font-semibold tabular-nums leading-tight">
          {summary.yesterdayCommission.toFixed(2)}
        </div>
        <div className="inline-flex items-center justify-center mt-2 px-4 h-[26px] rounded-full bg-white text-[#f95959] text-[13px] font-medium shadow-sm">
          Yesterday&apos;s total commission
        </div>
        <p className="text-[11.5px] mt-2 opacity-95">
          Agency {summary.agencyLevel.level} · Upgrade level to increase 6-tier commission income
        </p>
      </section>

      {/* Overlapping Subordinates Card */}
      <div className="mx-3 -mt-[54px] relative z-10 bg-white rounded-[11px] overflow-hidden shadow-[0_4px_14px_rgba(30,38,55,0.08)] text-[#1e2637]">
        <div className="grid grid-cols-2 h-[41px] bg-[#f95959] text-white text-[13px] font-medium">
          <div className="flex items-center justify-center border-r border-white/20">
            Direct subordinates
          </div>
          <div className="flex items-center justify-center">Team subordinates</div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-[#eef0f6] py-3.5 text-center">
          <div className="space-y-3 px-2">
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">
                {summary.direct.registers}
              </div>
              <div className="text-[11px] text-[#768096]">Number of register</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#18b660] tabular-nums">
                {summary.direct.depositCount}
              </div>
              <div className="text-[11px] text-[#768096]">Deposit number</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#feaa57] tabular-nums">
                {summary.direct.depositAmount.toLocaleString("en-IN")}
              </div>
              <div className="text-[11px] text-[#768096]">Deposit amount</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">
                {summary.direct.firstDepositors}
              </div>
              <div className="text-[11px] text-[#768096] leading-tight">
                Number of people making first deposit
              </div>
            </div>
          </div>

          <div className="space-y-3 px-2">
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">
                {summary.team.registers}
              </div>
              <div className="text-[11px] text-[#768096]">Number of register</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#18b660] tabular-nums">
                {summary.team.depositCount}
              </div>
              <div className="text-[11px] text-[#768096]">Deposit number</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#feaa57] tabular-nums">
                {summary.team.depositAmount.toLocaleString("en-IN")}
              </div>
              <div className="text-[11px] text-[#768096]">Deposit amount</div>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-[#1e2637] tabular-nums">
                {summary.team.firstDepositors}
              </div>
              <div className="text-[11px] text-[#768096] leading-tight">
                Number of people making first deposit
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body below overlapping card */}
      <div className="mt-4 px-3 space-y-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setModal("Share invite")}
            className="flex-1 h-[40px] rounded-full daman-gradient text-white text-[14.5px] font-bold flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(249,89,89,0.28)] active:scale-[0.985] transition"
          >
            <Share2 className="w-4 h-4" />
            {copiedLink ? "LINK COPIED!" : "INVITATION LINK"}
          </button>
          <button
            type="button"
            onClick={() => copyText(shareUrl, "link")}
            className="px-4 h-[40px] rounded-full bg-white border border-[#f95959]/40 text-[#f95959] text-[12.5px] font-bold shrink-0"
          >
            {copiedLink ? "Copied" : "Copy"}
          </button>
        </div>

        {/* Menu List Rows */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => setModal("Partner rewards")}
            className="w-full bg-white rounded-[10px] px-3.5 py-3 flex items-center justify-between shadow-[0_1px_4px_rgba(30,38,55,0.04)]"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#1e2637]">
              <Award className="w-[24px] h-[24px] text-[#f95959]" />
              <span>Partner rewards (13 Tiers)</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
          </button>

          <button
            type="button"
            onClick={() => copyText(inviteCode, "code")}
            className="w-full bg-white rounded-[10px] px-3.5 py-3 flex items-center justify-between shadow-[0_1px_4px_rgba(30,38,55,0.04)]"
          >
            <span className="flex items-center gap-3 text-[14px] text-[#1e2637]">
              <Copy className="w-[22px] h-[22px] text-[#f95959]" />
              <span>Copy invitation code</span>
            </span>
            <span className="flex items-center gap-1.5 text-[13px] text-[#768096] font-mono">
              {inviteCode}
              {copiedCode ? (
                <Check className="w-4 h-4 text-[#18b660]" />
              ) : (
                <Copy className="w-4 h-4 text-[#768096]" />
              )}
            </span>
          </button>

          {(
            [
              { label: "Subordinate data", icon: Users },
              { label: "Commission detail", icon: Coins },
              { label: "Invitation rules", icon: BookOpen },
              { label: "Agent line customer service", icon: Headphones },
              { label: "Rebate ratio", icon: Percent },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setModal(item.label)}
                className="w-full bg-white rounded-[10px] px-3.5 py-3 flex items-center justify-between shadow-[0_1px_4px_rgba(30,38,55,0.04)]"
              >
                <span className="flex items-center gap-3 text-[14px] text-[#1e2637]">
                  <Icon className="w-[22px] h-[22px] text-[#f95959]" />
                  <span>{item.label}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
              </button>
            );
          })}
        </div>

        {/* Bottom Promotion Data Card */}
        <div className="bg-white rounded-[10px] p-3.5 shadow-[0_1px_6px_rgba(30,38,55,0.05)] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[14.5px] font-semibold text-[#1e2637]">
              <BarChart3 className="w-5 h-5 text-[#f95959]" />
              <span>Promotion data</span>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#fff1f0] text-[#f95959]">
              {summary.agencyLevel.level}
            </span>
          </div>
          <div className="grid grid-cols-2 divide-x divide-[#eef0f6] text-center gap-y-3">
            <div className="py-1">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">
                {summary.weekCommission.toFixed(2)}
              </div>
              <div className="text-[11.5px] text-[#768096]">This Week</div>
            </div>
            <div className="py-1">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">
                {summary.totalCommission.toFixed(2)}
              </div>
              <div className="text-[11.5px] text-[#768096]">Total commission</div>
            </div>
            <div className="py-1 border-t border-[#eef0f6] pt-3">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">
                {summary.direct.registers}
              </div>
              <div className="text-[11.5px] text-[#768096]">Direct Subordinate</div>
            </div>
            <div className="py-1 border-t border-[#eef0f6] pt-3">
              <div className="text-[16px] font-semibold text-[#1e2637] tabular-nums">
                {summary.team.registers}
              </div>
              <div className="text-[11.5px] text-[#768096] px-2 leading-tight">
                Total number of subordinates in the team
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {modal && (
        <div
          className="fixed inset-0 z-[480] bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setModal(null)}
        >
          <div
            className="w-full max-w-[420px] bg-white rounded-t-[18px] sm:rounded-[16px] overflow-hidden shadow-2xl max-h-[85vh] flex flex-col animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[48px] daman-gradient px-4 flex items-center justify-between text-white shrink-0">
              <span className="text-[15px] font-bold">{modal}</span>
              <button type="button" onClick={() => setModal(null)} aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto text-[12.5px] text-[#1e2637] space-y-3">
              {modal === "Share invite" && (
                <div className="space-y-3 text-center">
                  <div className="p-3 rounded-[10px] bg-[#f7f8ff] border border-[#eef0f6]">
                    <div className="text-[11px] text-[#768096]">Your Invitation Code</div>
                    <div className="text-[20px] font-black font-mono text-[#f95959] mt-0.5">
                      {inviteCode}
                    </div>
                  </div>
                  <div className="p-3 rounded-[10px] bg-[#f7f8ff] border border-[#eef0f6] font-mono text-[11px] break-all text-[#1e2637]">
                    {shareUrl}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(shareUrl, "link")}
                    className="w-full h-[40px] rounded-full daman-gradient text-white font-bold text-[14px]"
                  >
                    {copiedLink ? "Invitation Link Copied!" : "Copy Invitation Link"}
                  </button>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {[
                      { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`Join ZayranClub using code ${inviteCode}: ${shareUrl}`)}` },
                      { name: "Telegram", href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`Join ZayranClub with code ${inviteCode}`)}` },
                      { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}` },
                      { name: "X / Twitter", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Join ZayranClub with code ${inviteCode}`)}&url=${encodeURIComponent(shareUrl)}` },
                    ].map((s) => (
                      <a
                        key={s.name}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 rounded-[10px] bg-[#fff4f3] text-[#f95959] font-semibold text-[12px]"
                      >
                        {s.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {modal === "New subordinates" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    {(["today", "yesterday", "month"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setNewSubFilter(k)}
                        className={`py-2 rounded-[8px] text-[12px] font-bold capitalize ${
                          newSubFilter === k ? "daman-gradient text-white" : "bg-[#f7f8ff] text-[#768096]"
                        }`}
                      >
                        {k === "month" ? "This month" : k}
                      </button>
                    ))}
                  </div>
                  {newSubs.length === 0 ? (
                    <div className="py-8 text-center text-[#768096]">No new subordinates in this period.</div>
                  ) : (
                    newSubs.map((s) => (
                      <div key={s.user.id} className="p-3 rounded-[10px] bg-[#f7f8ff] flex justify-between items-center">
                        <div>
                          <div className="font-bold">{s.user.displayName}</div>
                          <div className="text-[11px] text-[#768096] font-mono">
                            UID:{s.user.uid} · Tier {s.tier}
                          </div>
                        </div>
                        <span className="text-[10.5px] text-[#768096]">
                          {s.user.createdAt.slice(0, 10)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {modal === "Subordinate data" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Search UID / Name"
                      value={subSearch}
                      onChange={(e) => setSubSearch(e.target.value)}
                      className="px-3 py-2 rounded-[8px] bg-[#f7f8ff] border border-[#e1e1e1] text-[12px]"
                    />
                    <select
                      value={subTier}
                      onChange={(e) => setSubTier(e.target.value)}
                      className="px-2.5 py-2 rounded-[8px] bg-[#f7f8ff] border border-[#e1e1e1] text-[12px]"
                    >
                      <option value="ALL">All Tiers</option>
                      {[1, 2, 3, 4, 5, 6].map((t) => (
                        <option key={t} value={String(t)}>
                          Tier {t}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={subDate}
                      onChange={(e) => setSubDate(e.target.value)}
                      className="px-2.5 py-2 rounded-[8px] bg-[#f7f8ff] border border-[#e1e1e1] text-[12px]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2.5 rounded-[8px] bg-[#f7f8ff]">
                      <div className="font-bold text-[#1e2637]">
                        {filteredSubs.filter((s) => s.depositCount > 0).length}
                      </div>
                      <div className="text-[10.5px] text-[#768096]">Deposit number</div>
                    </div>
                    <div className="p-2.5 rounded-[8px] bg-[#f7f8ff]">
                      <div className="font-bold text-[#feaa57]">
                        ₹{filteredSubs.reduce((sum, s) => sum + s.depositAmount, 0).toLocaleString("en-IN")}
                      </div>
                      <div className="text-[10.5px] text-[#768096]">Deposit amount</div>
                    </div>
                    <div className="p-2.5 rounded-[8px] bg-[#f7f8ff]">
                      <div className="font-bold text-[#1e2637]">
                        ₹{filteredSubs.reduce((sum, s) => sum + s.betAmount, 0).toLocaleString("en-IN")}
                      </div>
                      <div className="text-[10.5px] text-[#768096]">Total bet</div>
                    </div>
                    <div className="p-2.5 rounded-[8px] bg-[#f7f8ff]">
                      <div className="font-bold text-[#18b660]">
                        ₹{filteredSubs.reduce((sum, s) => sum + s.commission, 0).toFixed(2)}
                      </div>
                      <div className="text-[10.5px] text-[#768096]">Commission</div>
                    </div>
                  </div>
                  {filteredSubs.length === 0 ? (
                    <div className="py-6 text-center text-[#768096]">No matching subordinates found.</div>
                  ) : (
                    filteredSubs.map((s) => (
                      <div key={s.user.id} className="p-3 rounded-[10px] bg-[#f7f8ff] space-y-1 text-[11.5px]">
                        <div className="flex justify-between font-bold">
                          <span>UID:{s.user.uid} ({s.user.displayName})</span>
                          <span className="text-[#f95959]">Level {s.tier}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1 text-[#768096]">
                          <span>Dep: ₹{s.depositAmount}</span>
                          <span>Bet: ₹{s.betAmount}</span>
                          <span className="text-[#18b660] text-right">Comm: ₹{s.commission.toFixed(2)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {modal === "Commission detail" && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-[10px] bg-[#f7f8ff] space-y-2">
                    <div className="flex justify-between font-bold">
                      <span className="text-[#18b660]">Settlement successful</span>
                      <span className="text-[11px] text-[#768096]">Auto-credited daily 01:00</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[12px]">
                      <div>
                        <span className="text-[#768096] block text-[10.5px]">Team bettors</span>
                        <span className="font-bold">{summary.team.registers} People</span>
                      </div>
                      <div>
                        <span className="text-[#768096] block text-[10.5px]">Total bet volume</span>
                        <span className="font-bold">₹{summary.team.betAmount.toLocaleString("en-IN")}</span>
                      </div>
                      <div>
                        <span className="text-[#768096] block text-[10.5px]">Commission payout</span>
                        <span className="font-bold text-[#f95959]">₹{summary.totalCommission.toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-[#768096] block text-[10.5px]">Agency Level</span>
                        <span className="font-bold">{summary.agencyLevel.level}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {modal === "Partner rewards" && (
                <div className="space-y-2">
                  <div className="p-2.5 rounded-[8px] bg-[#fff4f3] text-[#f95959] text-center font-semibold text-[11.5px]">
                    Direct qualified invitees: {summary.direct.depositCount} (min ₹300 deposit each)
                  </div>
                  {BDG_INVITATION_BONUS_TIERS.map((t) => {
                    const done = summary.direct.depositCount >= t.invitees;
                    return (
                      <div
                        key={t.id}
                        className={`p-2.5 rounded-[8px] flex justify-between items-center ${
                          done ? "bg-[#ecfdf3] border border-[#18b660]/30" : "bg-[#f7f8ff]"
                        }`}
                      >
                        <div>
                          <div className="font-bold">
                            {t.label}: {t.invitees.toLocaleString("en-IN")} invitees
                          </div>
                          <div className="text-[10.5px] text-[#768096]">
                            {Math.min(summary.direct.depositCount, t.invitees)}/{t.invitees} qualified
                          </div>
                        </div>
                        <span className="font-bold text-[#18b660]">
                          ₹{t.reward.toLocaleString("en-IN")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {modal === "Invitation rules" && (
                <div className="space-y-3">
                  <div className="space-y-2">
                    {BDG_PROMOTION_RULES.map((r, i) => (
                      <div key={i} className="p-2.5 rounded-[8px] bg-[#f7f8ff] flex gap-2 text-[11.5px]">
                        <span className="font-bold text-[#f95959] shrink-0">0{i + 1}</span>
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="border-b border-[#e1e1e1] text-[#768096]">
                          <th className="py-1.5 pr-2">Level</th>
                          <th className="py-1.5 px-2">Team No.</th>
                          <th className="py-1.5 px-2">Team Bet</th>
                          <th className="py-1.5 pl-2 text-right">Team Dep</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0f2f7]">
                        {BDG_AGENCY_LEVELS.map((lvl) => (
                          <tr key={lvl.level} className={lvl.level === summary.agencyLevel.level ? "bg-[#fff4f3]" : ""}>
                            <td className="py-1.5 pr-2 font-bold text-[#f95959]">{lvl.level}</td>
                            <td className="py-1.5 px-2">{lvl.teamNumber}</td>
                            <td className="py-1.5 px-2">{lvl.teamBettingLabel}</td>
                            <td className="py-1.5 pl-2 text-right font-semibold">{lvl.teamDepositLabel}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {modal === "Rebate ratio" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {BDG_REBATE_CATEGORIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setRebateCat(c)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          rebateCat === c ? "daman-gradient text-white" : "bg-[#f7f8ff] text-[#768096]"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[10px]">
                      <thead>
                        <tr className="border-b border-[#e1e1e1] text-[#768096]">
                          <th className="py-1 pr-1">Lvl</th>
                          <th className="py-1 px-1">T1</th>
                          <th className="py-1 px-1">T2</th>
                          <th className="py-1 px-1">T3</th>
                          <th className="py-1 px-1">T4</th>
                          <th className="py-1 px-1">T5</th>
                          <th className="py-1 pl-1 text-right">T6</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0f2f7]">
                        {BDG_REBATE_TABLE[rebateCat].map((row) => (
                          <tr key={row.level} className={row.level === summary.agencyLevel.level ? "bg-[#fff4f3]" : ""}>
                            <td className="py-1.5 pr-1 font-bold text-[#f95959]">{row.level}</td>
                            {row.rates.map((rate, idx) => (
                              <td key={idx} className={`py-1.5 px-1 ${idx === 5 ? "text-right" : ""}`}>
                                {rate}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {modal === "Agent line customer service" && (
                <div className="text-center space-y-2 py-3">
                  <p className="text-[#768096]">24/7 Official Agency Support:</p>
                  <div className="p-3 rounded-[10px] bg-[#f7f8ff] font-mono font-bold text-[#f95959]">
                    {store?.platform.supportHandle || "@ZayranSupportDemo"}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
