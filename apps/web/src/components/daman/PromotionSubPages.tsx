"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Headphones,
  MessageCircle,
  Send,
  ShieldCheck,
} from "lucide-react";
import {
  getSessionUser,
  loadZayranStore,
  saveZayranStore,
  type ZayranStoreState,
  type ZayranUser,
} from "@/lib/zayran-store";
import { PORTAL_PATHS } from "@/lib/portal-paths";
import {
  BDG_AGENCY_LEVELS,
  BDG_PROMOTION_RULES,
  BDG_REBATE_CATEGORIES,
  BDG_REBATE_TABLE,
  computeUserReferralSummary,
  type BdgRebateCategory,
} from "@/lib/bdg-referral";
import { SubPageHeader } from "./SubPageHeader";

function useLiveStore() {
  const [store, setStore] = useState<ZayranStoreState | null>(null);
  const [user, setUser] = useState<ZayranUser | null>(null);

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

  const summary = useMemo(
    () =>
      store
        ? computeUserReferralSummary(store, user)
        : computeUserReferralSummary({ users: [], deposits: [] } as unknown as ZayranStoreState, null),
    [store, user]
  );

  return { store, user, summary };
}

/* ---------- 1. NEW SUBORDINATES (/promotion/subordinates) ---------- */
export function NewSubordinatesView() {
  const { summary } = useLiveStore();
  const [tab, setTab] = useState<"today" | "yesterday" | "month">("today");

  const list = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const yest = new Date(now);
    yest.setUTCDate(now.getUTCDate() - 1);
    const yestStr = yest.toISOString().slice(0, 10);
    const monthStr = now.toISOString().slice(0, 7);

    return summary.subordinates.filter((s) => {
      const d = s.user.createdAt.slice(0, 10);
      if (tab === "today") return d === todayStr;
      if (tab === "yesterday") return d === yestStr;
      return d.startsWith(monthStr);
    });
  }, [summary.subordinates, tab]);

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="New subordinates" backHref="/promotion" />
      <div className="grid grid-cols-3 bg-white border-b border-[#eef0f6]">
        {(
          [
            { id: "today", label: "Today" },
            { id: "yesterday", label: "Yesterday" },
            { id: "month", label: "This month" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`py-3 text-[13px] font-medium border-b-2 transition ${
              tab === t.id
                ? "border-[#f95959] text-[#f95959] font-semibold"
                : "border-transparent text-[#768096]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-3 space-y-2.5">
        {list.length === 0 ? (
          <div className="py-16 text-center text-[13px] text-[#768096]">
            No new subordinates registered in this period.
          </div>
        ) : (
          list.map((s) => (
            <div
              key={s.user.id}
              className="bg-white rounded-[10px] p-3.5 shadow-[0_1px_4px_rgba(30,38,55,0.04)] flex items-center justify-between"
            >
              <div className="space-y-0.5">
                <div className="text-[14px] font-semibold text-[#1e2637]">
                  {s.user.phone
                    ? `${s.user.phone.slice(0, 3)}****${s.user.phone.slice(-3)}`
                    : s.user.displayName}
                </div>
                <div className="text-[11.5px] font-mono text-[#768096]">UID:{s.user.uid}</div>
                <div className="text-[11px] text-[#f95959] font-medium">
                  {s.tier === 1 ? "Direct subordinates" : `Team Tier ${s.tier}`}
                </div>
              </div>
              <div className="text-right text-[11px] text-[#768096] space-y-1">
                <div>{s.user.createdAt.replace("T", " ").slice(0, 19)}</div>
                <div className="font-semibold text-[#18b660]">
                  {s.depositAmount > 0 ? `Dep: ₹${s.depositAmount.toLocaleString("en-IN")}` : "Registered"}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- 2. INVITATION SHARE / POSTERS (/promotion/share) ---------- */
const POSTERS = [
  {
    id: 0,
    title: "Welcome to ZayranClub",
    subtitle: "Fair and justice · Open and transparent",
    accent: "from-[#1e4ed8] via-[#2563eb] to-[#0ea5e9]",
    badge: "Permanent commission up to 85%",
  },
  {
    id: 1,
    title: "Full Odds Bonus Rate",
    subtitle: "Financial security · Quick withdrawal",
    accent: "from-[#b91c1c] via-[#f95959] to-[#fb923c]",
    badge: "6-Tier Daily Settlement at 01:00",
  },
  {
    id: 2,
    title: "Build Your Elite Team",
    subtitle: "Invite friends · Income 10 billion Commission",
    accent: "from-[#0f172a] via-[#1e293b] to-[#b45309]",
    badge: "13 Bonus Tiers up to ₹3,655,555",
  },
];

export function ShareInviteView() {
  const { user } = useLiveStore();
  const [posterIdx, setPosterIdx] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const inviteCode = user?.referralCode || "ZT88733";
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${PORTAL_PATHS.memberRegister}?code=${encodeURIComponent(inviteCode)}`
      : `https://zayranclub.pages.dev${PORTAL_PATHS.memberRegister}?code=${encodeURIComponent(inviteCode)}`;

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(shareUrl)}`;
  const active = POSTERS[posterIdx];

  const copy = (val: string, kind: "link" | "code") => {
    navigator.clipboard?.writeText(val);
    if (kind === "link") {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Invite" backHref="/promotion" />
      <div className="px-4 pt-4 space-y-4">
        <p className="text-center text-[12px] text-[#768096]">
          Please swipe left - right to choose your favorite poster
        </p>

        {/* Poster Card Carousel */}
        <div className="relative">
          <div
            className={`rounded-[16px] bg-gradient-to-br ${active.accent} text-white p-5 shadow-xl space-y-4 text-center`}
          >
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-widest opacity-90">
              <ShieldCheck className="w-4 h-4" /> ZayranClub Official Partner
            </div>
            <h2 className="text-[21px] font-black leading-tight">{active.title}</h2>
            <p className="text-[12px] opacity-90">{active.subtitle}</p>

            <div className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur text-[11px] font-bold">
              {active.badge}
            </div>

            <div className="mx-auto w-[176px] h-[176px] bg-white rounded-[14px] p-2.5 shadow-lg flex items-center justify-center">
              <img
                src={qrUrl}
                alt="Invitation QR Code"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="font-mono text-[14px] font-bold tracking-wider">
              Invite Code: <span className="text-[#fde047]">{inviteCode}</span>
            </div>
            <div className="text-[11px] opacity-85">
              Invite friends · Income 10 billion Commission
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPosterIdx((i) => (i === 0 ? POSTERS.length - 1 : i - 1))}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center"
            aria-label="Previous poster"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setPosterIdx((i) => (i + 1) % POSTERS.length)}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center"
            aria-label="Next poster"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex justify-center gap-2">
          {POSTERS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPosterIdx(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === posterIdx ? "w-6 bg-[#f95959]" : "w-2 bg-[#cbd5e1]"
              }`}
              aria-label={`Poster ${idx + 1}`}
            />
          ))}
        </div>

        {/* Invite Link Display */}
        <div className="bg-white rounded-[12px] p-3 border border-[#eef0f6] font-mono text-[11px] break-all text-[#1e2637]">
          {shareUrl}
        </div>

        {/* Primary Action Buttons */}
        <div className="space-y-2.5">
          <a
            href={qrUrl}
            download={`zayran-invite-${inviteCode}.png`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-[42px] rounded-full daman-gradient text-white text-[14.5px] font-bold flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(249,89,89,0.28)]"
          >
            <Download className="w-4 h-4" /> DOWNLOAD QR CODE
          </a>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => copy(shareUrl, "link")}
              className="h-[40px] rounded-full border border-[#f95959] text-[#f95959] bg-white text-[13px] font-bold flex items-center justify-center gap-1.5"
            >
              {copiedLink ? <Check className="w-4 h-4 text-[#18b660]" /> : <Copy className="w-4 h-4" />}
              {copiedLink ? "Link Copied" : "Copy link"}
            </button>
            <button
              type="button"
              onClick={() => copy(inviteCode, "code")}
              className="h-[40px] rounded-full border border-[#cbd5e1] text-[#1e2637] bg-white text-[13px] font-bold flex items-center justify-center gap-1.5"
            >
              {copiedCode ? <Check className="w-4 h-4 text-[#18b660]" /> : <Copy className="w-4 h-4" />}
              {copiedCode ? "Code Copied" : "Copy code"}
            </button>
          </div>
        </div>

        {/* Share to Apps */}
        <div className="bg-white rounded-[12px] p-3.5 space-y-2.5 shadow-[0_1px_5px_rgba(30,38,55,0.04)]">
          <div className="text-[12px] font-semibold text-[#768096] text-center">
            Share to other apps to invite friend
          </div>
          <div className="grid grid-cols-4 gap-2 text-center text-[11.5px] font-semibold">
            {[
              { name: "WhatsApp", cls: "bg-emerald-50 text-emerald-700", href: `https://wa.me/?text=${encodeURIComponent(`Join ZayranClub using code ${inviteCode}: ${shareUrl}`)}` },
              { name: "Telegram", cls: "bg-sky-50 text-sky-700", href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`Join ZayranClub with code ${inviteCode}`)}` },
              { name: "Facebook", cls: "bg-blue-50 text-blue-700", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}` },
              { name: "X", cls: "bg-slate-100 text-slate-900", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Join ZayranClub with code ${inviteCode}`)}&url=${encodeURIComponent(shareUrl)}` },
            ].map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`py-2.5 rounded-[10px] ${s.cls} active:scale-95 transition`}
              >
                {s.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. SUBORDINATE DATA (/promotion/team-report) ---------- */
export function TeamReportView() {
  const { summary } = useLiveStore();
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("ALL");
  const [date, setDate] = useState("");
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return summary.subordinates.filter((s) => {
      if (tier !== "ALL" && s.tier !== Number(tier)) return false;
      if (date && !s.user.createdAt.startsWith(date)) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!s.user.uid.toLowerCase().includes(q) && !s.user.displayName.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [summary.subordinates, search, tier, date]);

  const copyUid = (uid: string) => {
    navigator.clipboard?.writeText(uid);
    setCopiedUid(uid);
    setTimeout(() => setCopiedUid(null), 1500);
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Subordinate data" backHref="/promotion" />

      <div className="p-3 space-y-3">
        <div className="bg-white rounded-[10px] p-3 space-y-2 shadow-[0_1px_4px_rgba(30,38,55,0.04)]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subordinate UID"
            className="w-full h-[38px] px-3 rounded-[8px] bg-[#f7f8ff] border border-[#eef0f6] text-[13px] outline-none focus:border-[#f95959]"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value)}
              className="h-[38px] px-2.5 rounded-[8px] bg-[#f7f8ff] border border-[#eef0f6] text-[12.5px]"
            >
              <option value="ALL">All</option>
              {[1, 2, 3, 4, 5, 6].map((t) => (
                <option key={t} value={String(t)}>
                  Tier {t}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-[38px] px-2.5 rounded-[8px] bg-[#f7f8ff] border border-[#eef0f6] text-[12.5px]"
            />
          </div>
        </div>

        {/* 2x3 Coral Summary Card */}
        <div className="daman-gradient rounded-[12px] p-4 text-white grid grid-cols-2 gap-y-4 text-center shadow-md">
          <div>
            <div className="text-[17px] font-bold tabular-nums">
              {filtered.filter((s) => s.depositCount > 0).length}
            </div>
            <div className="text-[11px] opacity-90">Deposit number</div>
          </div>
          <div>
            <div className="text-[17px] font-bold tabular-nums">
              ₹{filtered.reduce((a, s) => a + s.depositAmount, 0).toLocaleString("en-IN")}
            </div>
            <div className="text-[11px] opacity-90">Deposit amount</div>
          </div>
          <div>
            <div className="text-[17px] font-bold tabular-nums">
              {filtered.filter((s) => s.betAmount > 0).length}
            </div>
            <div className="text-[11px] opacity-90">Number of bettors</div>
          </div>
          <div>
            <div className="text-[17px] font-bold tabular-nums">
              ₹{filtered.reduce((a, s) => a + s.betAmount, 0).toLocaleString("en-IN")}
            </div>
            <div className="text-[11px] opacity-90">Total bet</div>
          </div>
          <div>
            <div className="text-[17px] font-bold tabular-nums">
              {filtered.filter((s) => s.hasFirstDeposit).length}
            </div>
            <div className="text-[11px] opacity-90 px-1 leading-tight">
              Number of people making first deposit
            </div>
          </div>
          <div>
            <div className="text-[17px] font-bold tabular-nums">
              ₹{filtered.filter((s) => s.hasFirstDeposit).reduce((a, s) => a + s.depositAmount, 0).toLocaleString("en-IN")}
            </div>
            <div className="text-[11px] opacity-90">First deposit amount</div>
          </div>
        </div>

        {/* Subordinate Cards */}
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-[#768096]">No data</div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((s) => (
              <div
                key={s.user.id}
                className="bg-white rounded-[10px] p-3.5 shadow-[0_1px_4px_rgba(30,38,55,0.04)] space-y-2 text-[12px]"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#f0f2f7]">
                  <button
                    type="button"
                    onClick={() => copyUid(s.user.uid)}
                    className="inline-flex items-center gap-1.5 font-mono font-bold text-[#1e2637]"
                  >
                    UID:{s.user.uid}
                    {copiedUid === s.user.uid ? (
                      <Check className="w-3.5 h-3.5 text-[#18b660]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#768096]" />
                    )}
                  </button>
                  <span className="px-2 py-0.5 rounded-full bg-[#fff1f0] text-[#f95959] text-[10.5px] font-bold">
                    Level {s.tier}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#768096]">Deposit amount</span>
                  <span className="font-semibold text-[#feaa57]">₹{s.depositAmount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#768096]">Bet amount</span>
                  <span className="font-semibold text-[#1e2637]">₹{s.betAmount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#768096]">Commission</span>
                  <span className="font-bold text-[#18b660]">₹{s.commission.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#768096]">Time</span>
                  <span className="text-[#768096]">{s.user.createdAt.slice(0, 10)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 4. COMMISSION DETAIL (/promotion/commission) ---------- */
export function CommissionDetailView() {
  const { summary } = useLiveStore();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Commission detail" backHref="/promotion" />
      <div className="p-3 space-y-3">
        <div className="bg-white rounded-[10px] p-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full h-[38px] px-3 rounded-[8px] bg-[#f7f8ff] border border-[#eef0f6] text-[13px]"
          />
        </div>

        <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_2px_8px_rgba(30,38,55,0.05)]">
          <div className="px-4 py-3 border-b border-[#f0f2f7] flex items-center justify-between">
            <span className="text-[13px] font-bold text-[#18b660]">Settlement successful</span>
            <span className="text-[11px] text-[#768096]">{date} 01:00:00</span>
          </div>
          <div className="p-4 space-y-2.5 text-[12.5px]">
            <p className="text-[11.5px] text-[#768096]">
              The commission has been automatically credited to your balance
            </p>
            <div className="flex justify-between py-1">
              <span className="text-[#768096]">Number of bettors</span>
              <span className="font-semibold">{summary.team.registers} People</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[#768096]">Bet amount</span>
              <span className="font-semibold">₹{summary.team.betAmount.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[#768096]">Commission payout</span>
              <span className="font-bold text-[#feaa57]">₹{summary.totalCommission.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[#768096]">Date</span>
              <span className="text-[#768096]">{date} 00:00:00</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 5. INVITATION RULES (/promotion/rules) ---------- */
export function PromotionRulesView() {
  const { summary } = useLiveStore();

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Invitation rules" backHref="/promotion" />
      <div className="p-3 space-y-3">
        <div className="text-center py-2">
          <h2 className="text-[17px] font-bold text-[#f95959]">【Promotion partner】program</h2>
          <p className="text-[12px] text-[#768096] mt-0.5">This activity is valid for a long time</p>
        </div>

        <div className="space-y-2.5">
          {BDG_PROMOTION_RULES.map((rule, idx) => (
            <div
              key={idx}
              className="bg-white rounded-[12px] p-3.5 shadow-[0_1px_5px_rgba(30,38,55,0.04)] text-[12.5px] leading-relaxed text-[#51596c]"
            >
              <div className="inline-block px-3 py-0.5 rounded-full daman-gradient text-white text-[11px] font-bold mb-1.5">
                0{idx + 1}
              </div>
              <p>{rule}</p>
              {idx === 5 && (
                <Link
                  href="/promotion/rebate-ratio"
                  className="inline-block mt-1.5 text-[#f95959] font-semibold"
                >
                  View rebate ratio &gt;&gt;
                </Link>
              )}
            </div>
          ))}
        </div>

        {/* Agency L0 - L10 Table */}
        <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_2px_8px_rgba(30,38,55,0.05)]">
          <div className="daman-gradient px-3 py-2.5 text-white grid grid-cols-4 text-[11.5px] font-bold text-center">
            <span>Rebate level</span>
            <span>Team Number</span>
            <span>Team Betting</span>
            <span>Team Deposit</span>
          </div>
          <div className="divide-y divide-[#f0f2f7] text-[12px] text-center">
            {BDG_AGENCY_LEVELS.map((lvl) => (
              <div
                key={lvl.level}
                className={`grid grid-cols-4 py-2.5 ${
                  lvl.level === summary.agencyLevel.level ? "bg-[#fff4f3] font-bold" : ""
                }`}
              >
                <span className="font-bold text-[#f95959]">{lvl.level}</span>
                <span>{lvl.teamNumber}</span>
                <span>{lvl.teamBettingLabel}</span>
                <span>{lvl.teamDepositLabel}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 6. REBATE RATIO (/promotion/rebate-ratio) ---------- */
export function RebateRatioView() {
  const { summary } = useLiveStore();
  const [cat, setCat] = useState<BdgRebateCategory>("Lottery");

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Rebate ratio" backHref="/promotion" />
      <div className="flex gap-1.5 p-2.5 bg-white border-b border-[#eef0f6] overflow-x-auto">
        {BDG_REBATE_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-4 py-2 rounded-full text-[12.5px] font-bold shrink-0 ${
              cat === c ? "daman-gradient text-white shadow-sm" : "bg-[#f7f8ff] text-[#768096]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="p-3 space-y-2.5">
        {BDG_REBATE_TABLE[cat].map((row) => (
          <div
            key={row.level}
            className={`bg-white rounded-[12px] p-3.5 shadow-[0_1px_5px_rgba(30,38,55,0.04)] ${
              row.level === summary.agencyLevel.level ? "ring-1 ring-[#f95959]" : ""
            }`}
          >
            <div className="text-[14px] font-bold text-[#1e2637] mb-2">
              Rebate level{" "}
              <span className="text-[#f95959] font-black">{row.level}</span>
              {row.level === summary.agencyLevel.level && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-[#fff1f0] text-[#f95959] text-[10px]">
                  Current
                </span>
              )}
            </div>
            <div className="space-y-1.5 text-[12px]">
              {row.rates.map((rate, i) => (
                <div key={i} className="flex items-center justify-between text-[#768096]">
                  <span>{i + 1} level lower level commission rebate</span>
                  <span className="font-semibold text-[#1e2637] tabular-nums">{rate}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 7. AGENT LINE CUSTOMER SERVICE (/promotion/service) ---------- */
export function AgentServiceView() {
  const { store, user } = useLiveStore();
  const [subject, setSubject] = useState("Agency / Commission Query");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!store || !message.trim()) return;
    saveZayranStore({
      ...store,
      tickets: [
        {
          id: `tkt-${Date.now().toString().slice(-5)}`,
          uid: user?.uid || "GUEST",
          displayName: user?.displayName || "Guest",
          subject: subject.trim() || "Support",
          message: message.trim(),
          status: "OPEN",
          createdAt: new Date().toISOString(),
        },
        ...store.tickets,
      ],
    });
    setMessage("");
    setSent("Your request has been sent to our live support desk!");
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      <SubPageHeader title="Customer Service" backHref="/promotion" />
      <div className="p-3 space-y-3">
        <div className="daman-gradient rounded-[14px] p-5 text-white text-center space-y-2">
          <Headphones className="w-10 h-10 mx-auto" />
          <div className="text-[17px] font-bold">24/7 Agent Line Live Support</div>
          <p className="text-[12px] opacity-90">
            Official Handle:{" "}
            <strong className="font-mono">
              {store?.platform.supportHandle || "@ZayranSupportDemo"}
            </strong>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={`https://t.me/${(store?.platform.supportHandle || "ZayranSupportDemo").replace("@", "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white rounded-[12px] p-4 shadow-sm flex flex-col items-center gap-1.5 text-[13px] font-semibold text-sky-600"
          >
            <Send className="w-6 h-6" /> Telegram Support
          </a>
          <Link
            href="/main/feedback"
            className="bg-white rounded-[12px] p-4 shadow-sm flex flex-col items-center gap-1.5 text-[13px] font-semibold text-[#f95959]"
          >
            <MessageCircle className="w-6 h-6" /> My Tickets
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-[12px] p-4 space-y-3 shadow-sm">
          <div className="text-[14px] font-bold">Send Direct Message</div>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="w-full h-[40px] px-3 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1] text-[13px]"
          />
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your issue (deposit, commission, account)..."
            className="w-full p-3 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1] text-[13px]"
          />
          <button
            type="submit"
            className="w-full h-[42px] rounded-full daman-gradient text-white font-bold text-[14px]"
          >
            Submit to LiveChat
          </button>
          {sent && <div className="text-[12px] text-center text-[#18b660] font-semibold">{sent}</div>}
        </form>
      </div>
    </div>
  );
}
