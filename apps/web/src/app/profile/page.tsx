"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  RefreshCw,
  ShieldCheck,
  Settings,
  Megaphone,
  Headphones,
  MessageSquareText,
  BookOpen,
  Box,
  Power,
  X,
  Copy,
  Check,
} from "lucide-react";
import {
  GoldStarAvatar,
  MenuCardIcon,
  QuickActionIcon,
} from "@/components/DashboardIcons";
import {
  ZayranStoreState,
  ZayranUser,
  getSessionUser,
  isAdminRole,
  loadZayranStore,
  saveZayranStore,
  setSessionUser,
} from "@/lib/zayran-store";

type DetailModalKind =
  | null
  | { title: string; kind: "deposits" | "withdrawals" | "allBets" | "winBets" | "ledger" | "bonus"; subtitle: string };

type ServiceModalKind =
  | null
  | "settings"
  | "notification"
  | "service"
  | "ticket"
  | "guide"
  | "about";

const DASHBOARD_CARDS: {
  title: string;
  sub: string;
  icon: "transaction" | "orange" | "blue";
  href?: string;
  modal?: DetailModalKind;
}[] = [
  { title: "New Deposit", sub: "Send Deposit Request", icon: "transaction", href: "/wallet?tab=deposit" },
  { title: "New Withdrawal", sub: "Send Withdrawal Request", icon: "transaction", href: "/wallet?tab=withdraw" },
  {
    title: "Deposit Amount",
    sub: "My Deposit History",
    icon: "orange",
    modal: { title: "Deposit Amount", kind: "deposits", subtitle: "My Deposit History" },
  },
  {
    title: "Deposit Amount (Online)",
    sub: "My Deposit History (Online)",
    icon: "orange",
    modal: { title: "Deposit Amount (Online)", kind: "deposits", subtitle: "Online Sandbox Deposits" },
  },
  {
    title: "Withdrawal",
    sub: "My Withdraw History",
    icon: "blue",
    modal: { title: "Withdrawal", kind: "withdrawals", subtitle: "My Withdraw History" },
  },
  {
    title: "All Bet",
    sub: "All Bet Win/Lose History",
    icon: "orange",
    modal: { title: "All Bet", kind: "allBets", subtitle: "All Bet Win/Lose History" },
  },
  {
    title: "Win Bet",
    sub: "Win Bet History",
    icon: "blue",
    modal: { title: "Win Bet", kind: "winBets", subtitle: "Winning Bet History" },
  },
  {
    title: "Trade Commission",
    sub: "Trade Commission History",
    icon: "orange",
    modal: { title: "Trade Commission", kind: "bonus", subtitle: "Tiered Wager Rebate & Commission" },
  },
  {
    title: "Salary Bonus",
    sub: "Salary Bonus History",
    icon: "blue",
    modal: { title: "Salary Bonus", kind: "bonus", subtitle: "Monthly VIP Salary Credits" },
  },
  {
    title: "Referral Bonus",
    sub: "Referral Bonus History",
    icon: "blue",
    modal: { title: "Referral Bonus", kind: "bonus", subtitle: "Direct Invite Bonus History" },
  },
  {
    title: "Referral Level Bonus",
    sub: "Referral Level Bonus History",
    icon: "orange",
    modal: { title: "Referral Level Bonus", kind: "bonus", subtitle: "L1 / L2 / L3 Team Commission" },
  },
  {
    title: "Rescue Bonus",
    sub: "Rescue Bonus History",
    icon: "blue",
    modal: { title: "Rescue Bonus", kind: "bonus", subtitle: "Loss Rescue Rebate Credits" },
  },
  {
    title: "Daily Recharge Bonus",
    sub: "Daily Recharge Bonus History",
    icon: "orange",
    modal: { title: "Daily Recharge Bonus", kind: "bonus", subtitle: "First Daily Deposit Rewards" },
  },
  {
    title: "Winning Streak Bonus",
    sub: "Winning Streak Bonus History",
    icon: "blue",
    modal: { title: "Winning Streak Bonus", kind: "bonus", subtitle: "Consecutive Win Go Streaks" },
  },
  {
    title: "Deposit Bonus history",
    sub: "Deposit Bonus history",
    icon: "orange",
    modal: { title: "Deposit Bonus History", kind: "deposits", subtitle: "Deposit Bonus Ledger" },
  },
  {
    title: "Debit Credit history",
    sub: "Debit Credit history",
    icon: "blue",
    modal: { title: "Debit Credit History", kind: "ledger", subtitle: "Combined Account Ledger" },
  },
];

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<ZayranUser | null>(null);
  const [guestBalance, setGuestBalance] = useState(10000);
  const [store, setStore] = useState<ZayranStoreState | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [detailModal, setDetailModal] = useState<DetailModalKind>(null);
  const [serviceModal, setServiceModal] = useState<ServiceModalKind>(null);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketNotice, setTicketNotice] = useState("");

  const sync = () => {
    setStore(loadZayranStore());
    const s = getSessionUser();
    setUser(s);
    if (!s) {
      try {
        const gb = localStorage.getItem("zayran_guest_balance");
        if (gb && !Number.isNaN(Number(gb))) setGuestBalance(Number(gb));
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    sync();
    window.addEventListener("zayran-auth-change", sync);
    window.addEventListener("zayran-store-change", sync);
    return () => {
      window.removeEventListener("zayran-auth-change", sync);
      window.removeEventListener("zayran-store-change", sync);
    };
  }, []);

  const displayName = user?.displayName || "Demo Member";
  const vipTier = user?.vipTier || "VIP2";
  const uid = user?.uid || "ZC1000";
  const referralCode = user?.referralCode || "ZT88733";
  const balance = user?.balance ?? guestBalance;

  const handleRefresh = () => {
    setSpinning(true);
    sync();
    setTimeout(() => setSpinning(false), 500);
  };

  const handleCopyReferral = () => {
    navigator.clipboard?.writeText(referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleLogout = () => {
    if (user) {
      setSessionUser(null);
    }
    router.push("/login");
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim() || !store) return;
    const nextTicket = {
      id: `tkt-${Date.now().toString().slice(-5)}`,
      uid,
      displayName,
      subject: ticketSubject.trim(),
      message: ticketMessage.trim(),
      status: "OPEN" as const,
      createdAt: new Date().toISOString(),
    };
    saveZayranStore({
      ...store,
      tickets: [nextTicket, ...store.tickets],
    });
    setTicketSubject("");
    setTicketMessage("");
    setTicketNotice("Support ticket submitted! View status in Admin Console.");
  };

  const userDeposits =
    store?.deposits.filter((d) => !user || d.uid === user.uid || d.userId === user.id) || [];
  const userWithdrawals =
    store?.withdrawals.filter((w) => !user || w.uid === user.uid || w.userId === user.id) || [];
  const userBets =
    store?.gameHistory.filter((g) => !user || g.uid === user.uid || g.uid === "DEMO") || [];

  return (
    <div className="bg-[#1f1f1f] min-h-screen pb-6 space-y-3.5">
      {/* Curved Orange Member Header (matching /User/account.php) */}
      <div className="zanthium-orange-gradient px-4 pt-4 pb-16 rounded-b-[32px] text-white">
        <div className="flex items-center gap-3.5">
          <GoldStarAvatar size={64} />
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] font-bold text-[#BBF7E0] tracking-wide">
                NAME :: {displayName}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-300 text-[#6c3a00] text-[10px] font-black">
                {vipTier}
              </span>
            </div>
            <div className="text-[13px] font-bold text-[#BBF7E0] tracking-wide">
              USER ID :: {uid}
            </div>
            <button
              type="button"
              onClick={handleCopyReferral}
              className="flex items-center gap-1.5 text-[13px] font-bold text-[#BBF7E0] tracking-wide hover:underline"
            >
              <span>REFERRAL CODE :: {referralCode}</span>
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3 h-3 opacity-80" />}
            </button>
          </div>
        </div>
      </div>

      {/* Overlapping White Total Balance Card */}
      <div className="px-3 -mt-12 relative z-10">
        <div className="bg-white rounded-xl p-3.5 shadow-[0_4px_18px_rgba(0,0,0,0.28)] text-[#151515]">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 font-medium">Total Balance</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-xl font-extrabold text-[#111] tabular-nums">
                  ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="text-slate-400 hover:text-slate-700"
                  aria-label="Refresh balance"
                >
                  <RefreshCw
                    className={`w-4 h-4 transition-transform duration-500 ${
                      spinning ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>
            </div>
            {!user && (
              <Link
                href="/login"
                className="px-3.5 py-1.5 rounded-full zanthium-orange-gradient text-white text-xs font-bold shadow"
              >
                Sign In
              </Link>
            )}
          </div>

          <div className="pt-3 grid grid-cols-5 gap-1 text-center">
            <Link href="/wallet" className="flex flex-col items-center gap-1">
              <QuickActionIcon kind="wallet" />
              <span className="text-[11px] font-medium text-[#333]">Wallet</span>
            </Link>
            <Link href="/wallet?tab=deposit" className="flex flex-col items-center gap-1">
              <QuickActionIcon kind="deposit" />
              <span className="text-[11px] font-medium text-[#333]">Deposit</span>
            </Link>
            <Link href="/wallet?tab=withdraw" className="flex flex-col items-center gap-1">
              <QuickActionIcon kind="withdraw" />
              <span className="text-[11px] font-medium text-[#333]">Withdraw</span>
            </Link>
            <Link href="/wallet?tab=p2p" className="flex flex-col items-center gap-1">
              <QuickActionIcon kind="p2p" />
              <span className="text-[11px] font-medium text-[#333]">P2P</span>
            </Link>
            <Link href="/rewards" className="flex flex-col items-center gap-1">
              <QuickActionIcon kind="vip" />
              <span className="text-[11px] font-medium text-[#333]">VIP</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Admin Console Link if signed in with Admin role */}
      {isAdminRole(user?.role) && (
        <div className="px-3">
          <Link
            href="/admin"
            className="bg-[#2b2b2b] border border-[#ff9801]/40 text-white rounded-xl p-3 flex items-center justify-between shadow"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#ff9801]" />
              <div>
                <div className="text-xs font-bold">Open Admin Console</div>
                <div className="text-[10px] text-slate-300">Signed in as {user?.role}</div>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full zanthium-orange-gradient text-[10px] font-bold">
              Enter
            </span>
          </Link>
        </div>
      )}

      {/* 2-Column Beige/Cream 16-Card Financial & Bonus Grid */}
      <div className="px-3 grid grid-cols-2 gap-2.5">
        {DASHBOARD_CARDS.map((card) => {
          const content = (
            <div className="bg-[#f3edc8] rounded-xl p-2.5 shadow-sm flex items-center gap-2 min-h-[62px] active:scale-[0.98] transition text-left w-full">
              <MenuCardIcon variant={card.icon} />
              <div className="min-w-0">
                <div className="text-[12px] font-bold text-[#9c3214] leading-tight">
                  {card.title}
                </div>
                <div className="text-[10px] text-[#4c483d] leading-tight mt-0.5">
                  {card.sub}
                </div>
              </div>
            </div>
          );

          if (card.href) {
            return (
              <Link key={card.title} href={card.href} className="block">
                {content}
              </Link>
            );
          }

          return (
            <button
              key={card.title}
              type="button"
              onClick={() => card.modal && setDetailModal(card.modal)}
              className="block w-full text-left"
            >
              {content}
            </button>
          );
        })}
      </div>

      {/* White Service Center Card (3x2 Grid) */}
      <div className="px-3">
        <div className="bg-white rounded-xl p-4 shadow-sm text-[#151515]">
          <h2 className="text-sm font-semibold text-[#151515] mb-3.5">Service center</h2>
          <div className="grid grid-cols-3 gap-y-4 gap-x-2 text-center text-[11px]">
            <button
              type="button"
              onClick={() => setServiceModal("settings")}
              className="flex flex-col items-center gap-1.5 text-[#555]"
            >
              <div className="w-8 h-8 rounded-full bg-orange-100 text-[#f5820d] flex items-center justify-center">
                <Settings className="w-5 h-5" />
              </div>
              <span>Settings</span>
            </button>

            <button
              type="button"
              onClick={() => setServiceModal("notification")}
              className="flex flex-col items-center gap-1.5 text-[#555]"
            >
              <div className="w-8 h-8 rounded-full bg-orange-100 text-[#f5820d] flex items-center justify-center">
                <Megaphone className="w-5 h-5" />
              </div>
              <span>Notification</span>
            </button>

            <button
              type="button"
              onClick={() => setServiceModal("service")}
              className="flex flex-col items-center gap-1.5 text-[#1d4ed8]"
            >
              <div className="w-8 h-8 rounded-full bg-orange-100 text-[#f5820d] flex items-center justify-center">
                <Headphones className="w-5 h-5" />
              </div>
              <span className="leading-tight">24/7 Customer service</span>
            </button>

            <button
              type="button"
              onClick={() => setServiceModal("ticket")}
              className="flex flex-col items-center gap-1.5 text-[#1d4ed8]"
            >
              <div className="w-8 h-8 rounded-full bg-amber-100 text-[#f59e0b] flex items-center justify-center">
                <MessageSquareText className="w-5 h-5" />
              </div>
              <span>Support Ticket</span>
            </button>

            <button
              type="button"
              onClick={() => setServiceModal("guide")}
              className="flex flex-col items-center gap-1.5 text-[#1d4ed8]"
            >
              <div className="w-8 h-8 rounded-full bg-amber-100 text-[#f59e0b] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <span>Beginner&apos;s Guide</span>
            </button>

            <button
              type="button"
              onClick={() => setServiceModal("about")}
              className="flex flex-col items-center gap-1.5 text-[#555]"
            >
              <div className="w-8 h-8 rounded-full bg-amber-100 text-[#f59e0b] flex items-center justify-center">
                <Box className="w-5 h-5" />
              </div>
              <span>About us</span>
            </button>
          </div>
        </div>
      </div>

      {/* Outlined Pill Log Out / Log In Button */}
      <div className="px-3 pt-1">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full py-2.5 rounded-full border border-[#666] text-[#999] text-sm font-medium flex items-center justify-center gap-2 hover:bg-white/5 transition"
        >
          <Power className="w-4 h-4" />
          <span>{user ? "Log out" : "Log in"}</span>
        </button>
      </div>

      {/* Financial / History Detail Modal */}
      {detailModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setDetailModal(null)}
        >
          <div
            className="w-full max-w-[420px] bg-[#292929] rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[82vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="zanthium-orange-gradient px-4 py-3 flex items-center justify-between text-white">
              <div>
                <div className="text-sm font-bold">{detailModal.title}</div>
                <div className="text-[11px] opacity-90">{detailModal.subtitle}</div>
              </div>
              <button type="button" onClick={() => setDetailModal(null)} aria-label="Close modal" className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 overflow-y-auto space-y-2 text-xs">
              {detailModal.kind === "deposits" &&
                (userDeposits.length === 0 ? (
                  <div className="py-8 text-center text-slate-400">No deposit records found.</div>
                ) : (
                  userDeposits.map((d) => (
                    <div
                      key={d.id}
                      className="bg-[#3A3A3A] rounded-xl p-3 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-white">
                          ₹{d.amount.toLocaleString("en-IN")} ({d.network})
                        </div>
                        <div className="text-[10px] text-slate-400">{d.id}</div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#40ad72]/20 text-[#40ad72] text-[10px] font-bold">
                        {d.status}
                      </span>
                    </div>
                  ))
                ))}

              {detailModal.kind === "withdrawals" &&
                (userWithdrawals.length === 0 ? (
                  <div className="py-8 text-center text-slate-400">No withdrawal records found.</div>
                ) : (
                  userWithdrawals.map((w) => (
                    <div
                      key={w.id}
                      className="bg-[#3A3A3A] rounded-xl p-3 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-white">
                          ₹{w.amount.toLocaleString("en-IN")} ({w.network})
                        </div>
                        <div className="text-[10px] text-slate-400">{w.targetAddress}</div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                        {w.status}
                      </span>
                    </div>
                  ))
                ))}

              {(detailModal.kind === "allBets" || detailModal.kind === "winBets") &&
                (() => {
                  const list =
                    detailModal.kind === "winBets"
                      ? userBets.filter((b) => b.isWin)
                      : userBets;
                  if (list.length === 0) {
                    return <div className="py-8 text-center text-slate-400">No bet history yet.</div>;
                  }
                  return list.map((b) => (
                    <div
                      key={b.id}
                      className="bg-[#3A3A3A] rounded-xl p-3 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-white">{b.gameName}</div>
                        <div className="text-[10px] text-slate-400">
                          Period #{b.roundNumber} • {b.choice} • Bet ₹{b.wager}
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-bold ${
                            b.isWin ? "text-[#40ad72]" : "text-[#fd565c]"
                          }`}
                        >
                          {b.isWin ? `+₹${b.payout}` : `-₹${b.wager}`}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {b.isWin ? "Succeed" : "Failed"}
                        </div>
                      </div>
                    </div>
                  ));
                })()}

              {detailModal.kind === "bonus" && (
                <div className="space-y-2">
                  <div className="bg-[#3A3A3A] rounded-xl p-3.5 text-slate-200 space-y-1">
                    <div className="font-bold text-[#ff9801]">Active Program Rules</div>
                    <p className="text-[11px] text-slate-300">
                      Rewards are automatically tracked from your valid wagers, referrals, and daily
                      check-ins. Visit Activity &amp; Promotion tabs to claim available bonuses.
                    </p>
                  </div>
                  <Link
                    href="/rewards"
                    className="block text-center py-2.5 rounded-full zanthium-orange-gradient text-white font-bold"
                  >
                    Open Activity Rewards
                  </Link>
                </div>
              )}

              {detailModal.kind === "ledger" && (
                <div className="space-y-2">
                  {userBets.slice(0, 8).map((b) => (
                    <div
                      key={b.id}
                      className="bg-[#3A3A3A] rounded-xl p-3 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-white">{b.gameName}</div>
                        <div className="text-[10px] text-slate-400">#{b.roundNumber}</div>
                      </div>
                      <span
                        className={`font-bold ${
                          b.isWin ? "text-[#40ad72]" : "text-[#fd565c]"
                        }`}
                      >
                        {b.isWin ? `+₹${b.payout}` : `-₹${b.wager}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Service Center Modal */}
      {serviceModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => {
            setServiceModal(null);
            setTicketNotice("");
          }}
        >
          <div
            className="w-full max-w-[360px] bg-[#292929] rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="zanthium-orange-gradient px-4 py-3 flex items-center justify-between text-white">
              <span className="text-sm font-bold capitalize">{serviceModal}</span>
              <button type="button" onClick={() => setServiceModal(null)} aria-label="Close modal">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 text-xs text-slate-200 space-y-3">
              {serviceModal === "settings" && (
                <div className="space-y-2">
                  <div className="flex justify-between py-1.5 border-b border-white/10">
                    <span className="text-slate-400">Member Name</span>
                    <span className="font-bold">{displayName}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/10">
                    <span className="text-slate-400">UID</span>
                    <span className="font-bold">{uid}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/10">
                    <span className="text-slate-400">VIP Tier</span>
                    <span className="font-bold text-[#ff9801]">{vipTier}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-400">Status</span>
                    <span className="font-bold text-[#40ad72]">{user?.status || "ACTIVE"}</span>
                  </div>
                </div>
              )}

              {serviceModal === "notification" && (
                <div className="bg-[#3A3A3A] rounded-xl p-3 space-y-1">
                  <div className="font-bold text-[#ff9801]">Platform Notice</div>
                  <p>{store?.platform.marqueeAnnouncement}</p>
                </div>
              )}

              {serviceModal === "service" && (
                <div className="space-y-2">
                  <p>24/7 Demo Customer Support Handle:</p>
                  <div className="bg-[#3A3A3A] p-3 rounded-xl font-mono text-[#ff9801] font-bold">
                    {store?.platform.supportHandle || "@ZayranSupportDemo"}
                  </div>
                </div>
              )}

              {serviceModal === "ticket" && (
                <form onSubmit={handleCreateTicket} className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="Subject"
                    className="w-full px-3 py-2 rounded-xl bg-[#3A3A3A] border border-white/10 text-white"
                  />
                  <textarea
                    required
                    rows={3}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder="Describe your request..."
                    className="w-full px-3 py-2 rounded-xl bg-[#3A3A3A] border border-white/10 text-white"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-full zanthium-orange-gradient text-white font-bold"
                  >
                    Submit Ticket
                  </button>
                  {ticketNotice && (
                    <div className="text-[#40ad72] font-semibold">{ticketNotice}</div>
                  )}
                </form>
              )}

              {serviceModal === "guide" && (
                <div className="space-y-2 text-slate-300 leading-relaxed">
                  <p>
                    1. Open <strong className="text-white">Win Go Lottery</strong> from Home to play
                    30 Sec, 1 Min, 3 Min, or 5 Min prediction rounds.
                  </p>
                  <p>
                    2. Choose Green/Violet/Red, a number 0–9, or Big/Small, then confirm your order
                    before the 5-second lock window.
                  </p>
                  <p>
                    3. View your settled tickets in My History and claim daily Activity bonuses.
                  </p>
                </div>
              )}

              {serviceModal === "about" && (
                <div className="space-y-2 text-slate-300">
                  <p className="font-bold text-white">ZayranClub Virtual-Credit Demo Platform</p>
                  <p>
                    Mode: {store?.platform.usdtNetworkMode || "TESTNET_SANDBOX"}. No real money
                    wagers are processed on this demo platform.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
