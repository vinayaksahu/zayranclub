"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart2,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Crown,
  Gift,
  Globe,
  Headphones,
  History,
  Info,
  Megaphone,
  MessageSquare,
  Power,
  Receipt,
  RefreshCw,
  Settings,
  ShieldCheck,
  Ticket,
  Vault,
  Wallet,
  X,
} from "lucide-react";
import {
  ZayranStoreState,
  ZayranUser,
  getSessionUser,
  isAdminRole,
  isRootAdminRole,
  loadZayranStore,
  saveZayranStore,
  setSessionUser,
} from "@/lib/zayran-store";
import { PORTAL_PATHS } from "@/lib/portal-paths";
import { LanguageModal } from "./LanguageModal";

type HistoryKind = "allBets" | "transactions" | "deposits" | "withdrawals" | null;
type ServiceModalKind = "settings" | "feedback" | "service" | "guide" | "about" | "stats" | "coupons" | null;

export function AccountView() {
  const router = useRouter();
  const [user, setUser] = useState<ZayranUser | null>(null);
  const [guestBalance, setGuestBalance] = useState(333.15);
  const [store, setStore] = useState<ZayranStoreState | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [langOpen, setLangOpen] = useState(false);
  const [historyModal, setHistoryModal] = useState<HistoryKind>(null);
  const [serviceModal, setServiceModal] = useState<ServiceModalKind>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketNotice, setTicketNotice] = useState("");

  const sync = () => {
    try {
      setStore(loadZayranStore());
      const s = getSessionUser();
      setUser(s);
      if (!s) {
        const gb = localStorage.getItem("zayran_guest_balance");
        if (gb && !Number.isNaN(Number(gb))) setGuestBalance(Number(gb));
      }
    } catch {
      // ignore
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

  const displayName = user?.displayName || "MEMBERNNG";
  const uid = user?.uid || "1293786";
  const balance = user?.balance ?? guestBalance;
  const lastLogin = user?.lastLoginAt
    ? user.lastLoginAt.replace("T", " ").slice(0, 19)
    : "2026-12-23 16:30:00";

  const handleRefresh = () => {
    setSpinning(true);
    sync();
    setTimeout(() => setSpinning(false), 550);
  };

  const handleCopyUid = () => {
    navigator.clipboard?.writeText(uid);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 1600);
  };

  const handleLogoutClick = () => {
    if (!user) {
      router.push(PORTAL_PATHS.memberLogin);
      return;
    }
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    setSessionUser(null);
    router.push(PORTAL_PATHS.memberLogin);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim() || !store) return;
    saveZayranStore({
      ...store,
      tickets: [
        {
          id: `tkt-${Date.now().toString().slice(-5)}`,
          uid,
          displayName,
          subject: ticketSubject.trim(),
          message: ticketMessage.trim(),
          status: "OPEN",
          createdAt: new Date().toISOString(),
        },
        ...store.tickets,
      ],
    });
    setTicketSubject("");
    setTicketMessage("");
    setTicketNotice("Feedback submitted successfully!");
  };

  const userDeposits =
    store?.deposits.filter((d) => !user || d.uid === user.uid || d.userId === user.id) || [];
  const userWithdrawals =
    store?.withdrawals.filter((w) => !user || w.uid === user.uid || w.userId === user.id) || [];
  const userBets =
    store?.gameHistory.filter((g) => !user || g.uid === user.uid || g.uid === "DEMO") || [];

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-6">
      {/* Curved Coral Header */}
      <section className="daman-gradient rounded-b-[32px] px-4 pt-6 pb-[106px] text-white">
        <div className="flex items-center gap-3.5">
          <img
            src="/daman/avatars/1.png"
            alt="Avatar"
            className="w-[74px] h-[74px] rounded-full object-cover border-2 border-white/70 shadow-md shrink-0"
          />
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[16px] font-bold tracking-wide truncate">{displayName}</span>
              <img
                src="/daman/avatars/vip2.png"
                alt="VIP"
                className="h-[22px] w-auto object-contain"
              />
            </div>

            <button
              type="button"
              onClick={handleCopyUid}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#feaa57] text-white text-[11px] font-semibold"
            >
              <span>UID</span>
              <span className="opacity-70">|</span>
              <span className="tabular-nums">{uid}</span>
              {copiedUid ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3 opacity-90" />}
            </button>

            <div className="text-[11px] text-white/90">Last login: {lastLogin}</div>
          </div>
        </div>
      </section>

      {/* Overlapping White Total Balance Card */}
      <div className="px-3 -mt-[86px] space-y-3 relative z-10">
        <div className="bg-white rounded-[11px] p-4 shadow-[0_4px_14px_rgba(30,38,55,0.08)] space-y-4">
          <div className="flex items-center justify-between border-b border-[#f0f2f7] pb-3.5">
            <div>
              <div className="text-[13px] text-[#768096]">Total balance</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[20px] font-bold text-[#1e2637] tabular-nums">
                  ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="text-[#768096]"
                  aria-label="Refresh balance"
                >
                  <RefreshCw className={`w-4 h-4 ${spinning ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            <Link
              href="/wallet"
              className="px-4 h-[31px] rounded-full daman-gradient text-white text-[12.5px] font-semibold flex items-center justify-center shadow-sm"
            >
              Enter wallet
            </Link>
          </div>

          {/* 4 Quick Actions */}
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: "ARWallet", href: "/wallet", icon: Wallet, bg: "bg-[#fff1f0]", color: "text-[#f95959]" },
              { label: "Deposit", href: "/wallet?tab=deposit", icon: ArrowDownCircle, bg: "bg-[#fff7ea]", color: "text-[#feaa57]" },
              { label: "Withdraw", href: "/wallet?tab=withdraw", icon: ArrowUpCircle, bg: "bg-[#eef5ff]", color: "text-[#6ea8f4]" },
              { label: "VIP", href: "/activity", icon: Crown, bg: "bg-[#ecfdf3]", color: "text-[#18b660]" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex flex-col items-center gap-1.5 active:scale-95 transition"
                >
                  <div className={`w-[40px] h-[40px] rounded-[12px] ${item.bg} ${item.color} flex items-center justify-center`}>
                    <Icon className="w-[22px] h-[22px]" />
                  </div>
                  <span className="text-[12px] text-[#1e2637] font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Admin Console shortcut ONLY when logged in as admin */}
        {isAdminRole(user?.role) && (
          <Link
            href={isRootAdminRole(user?.role) ? PORTAL_PATHS.superRootPanel : PORTAL_PATHS.adminPanel}
            className="bg-white rounded-[11px] p-3 border border-[#f95959]/30 flex items-center justify-between shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#f95959]" />
              <div>
                <div className="text-[13px] font-bold text-[#1e2637]">Open Admin Console</div>
                <div className="text-[11px] text-[#768096]">Signed in as {user?.role}</div>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full daman-gradient text-white text-[11px] font-bold">
              Enter
            </span>
          </Link>
        )}

        {/* Safe Card */}
        <Link
          href="/wallet"
          className="bg-white rounded-[11px] p-3.5 shadow-[0_2px_8px_rgba(30,38,55,0.04)] flex items-center gap-3"
        >
          <div className="w-[46px] h-[46px] rounded-[12px] bg-[#fff5e8] text-[#feaa57] flex items-center justify-center shrink-0">
            <Vault className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-[#1e2637]">Safe</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#feaa57] text-white text-[11.5px] font-semibold tabular-nums">
                ₹0.00
              </span>
            </div>
            <p className="text-[11px] text-[#768096] mt-0.5 leading-snug">
              The daily interest rate is 0.1%, and the income is calculated once every 1 minutes.
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#b6bcc8] shrink-0" />
        </Link>

        {/* 2x2 Financial Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {[
            {
              title: "Game History",
              sub: "My game history",
              icon: History,
              color: "text-[#6ea8f4]",
              bg: "bg-[#eef5ff]",
              action: () => setHistoryModal("allBets"),
            },
            {
              title: "Transaction",
              sub: "My transaction history",
              icon: Receipt,
              color: "text-[#18b660]",
              bg: "bg-[#ecfdf3]",
              action: () => setHistoryModal("transactions"),
            },
            {
              title: "Deposit",
              sub: "My deposit history",
              icon: ArrowDownCircle,
              color: "text-[#f95959]",
              bg: "bg-[#fff1f0]",
              action: () => setHistoryModal("deposits"),
            },
            {
              title: "Withdraw",
              sub: "My withdraw history",
              icon: ArrowUpCircle,
              color: "text-[#feaa57]",
              bg: "bg-[#fff7ea]",
              action: () => setHistoryModal("withdrawals"),
            },
          ].map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.title}
                type="button"
                onClick={tile.action}
                className="bg-white rounded-[8px] p-3 shadow-[0_1px_5px_rgba(30,38,55,0.04)] flex items-center gap-2.5 text-left active:scale-[0.98] transition"
              >
                <div className={`w-[38px] h-[38px] rounded-[10px] ${tile.bg} ${tile.color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#1e2637] leading-tight">
                    {tile.title}
                  </div>
                  <div className="text-[10.5px] text-[#768096] leading-tight mt-0.5">{tile.sub}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Settings List Menu */}
        <div className="bg-white rounded-[11px] divide-y divide-[#f0f2f7] shadow-[0_1px_5px_rgba(30,38,55,0.04)] overflow-hidden">
          {[
            {
              label: "Notification",
              icon: Bell,
              onClick: () => window.dispatchEvent(new Event("zayran-open-announcements")),
            },
            {
              label: "Gifts",
              icon: Gift,
              onClick: () => router.push("/activity"),
            },
            {
              label: "My Top-Up Coupons",
              icon: Ticket,
              onClick: () => setServiceModal("coupons"),
            },
            {
              label: "Game statistics",
              icon: BarChart2,
              onClick: () => setServiceModal("stats"),
            },
            {
              label: "Language",
              icon: Globe,
              right: lang === "en" ? "English" : "Hindi",
              onClick: () => setLangOpen(true),
            },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.label}
                type="button"
                onClick={row.onClick}
                className="w-full px-3.5 py-3.5 flex items-center justify-between text-[14px] text-[#1e2637]"
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-[21px] h-[21px] text-[#f95959]" />
                  <span>{row.label}</span>
                </span>
                <span className="flex items-center gap-1.5 text-[12.5px] text-[#768096]">
                  {row.right && <span>{row.right}</span>}
                  <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Service Center 3x2 Grid */}
        <div className="bg-white rounded-[11px] p-4 shadow-[0_1px_5px_rgba(30,38,55,0.04)] space-y-4">
          <h2 className="text-[15.5px] font-semibold text-[#1e2637]">Service center</h2>
          <div className="grid grid-cols-3 gap-y-4 gap-x-2 text-center">
            {[
              { label: "Settings", icon: Settings, onClick: () => setServiceModal("settings") },
              { label: "Feedback", icon: MessageSquare, onClick: () => setServiceModal("feedback") },
              { label: "Announcement", icon: Megaphone, onClick: () => window.dispatchEvent(new Event("zayran-open-announcements")) },
              { label: "Customer Service", icon: Headphones, onClick: () => setServiceModal("service") },
              { label: "Beginner's Guide", icon: BookOpen, onClick: () => setServiceModal("guide") },
              { label: "About us", icon: Info, onClick: () => router.push("/main/About") },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="flex flex-col items-center gap-1.5 text-[11.5px] text-[#768096] active:scale-95 transition"
                >
                  <div className="w-[36px] h-[36px] rounded-full bg-[#fff1f0] text-[#f95959] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="leading-tight">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Outlined Log out / Log in button */}
        <button
          type="button"
          onClick={handleLogoutClick}
          className="w-full h-[42px] rounded-full border border-[#f95959] bg-[#f7f8ff] text-[#f95959] text-[15.5px] font-medium flex items-center justify-center gap-2 hover:bg-[#fff1f0] transition"
        >
          <Power className="w-4 h-4" />
          <span>{user ? "Log out" : "Log in"}</span>
        </button>
      </div>

      {/* Logout Confirmation Popup (exact match to reference screenshot) */}
      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-[520] bg-black/50 flex items-center justify-center p-5"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div
            className="w-full max-w-[330px] bg-white rounded-[18px] px-5 pt-7 pb-6 text-center shadow-2xl animate-popup-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto w-[72px] h-[72px] rounded-full bg-[#fb5b5b] flex items-center justify-center text-white text-[42px] font-black leading-none shadow-[0_6px_16px_rgba(251,91,91,0.3)]">
              !
            </div>
            <h3 className="mt-5 text-[19px] font-bold text-[#1e2637]">
              Do you want to log out?
            </h3>
            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={confirmLogout}
                className="w-full h-[44px] rounded-full daman-gradient text-white text-[16px] font-medium shadow-[0_4px_12px_rgba(249,89,89,0.28)] active:scale-[0.985] transition"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="w-full h-[44px] rounded-full border border-[#f95959] bg-white text-[#f95959] text-[16px] font-medium hover:bg-[#fff4f3] active:scale-[0.985] transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyModal && (
        <div
          className="fixed inset-0 z-[480] bg-black/55 flex items-end justify-center"
          onClick={() => setHistoryModal(null)}
        >
          <div
            className="w-full max-w-[400px] bg-white rounded-t-[20px] overflow-hidden shadow-2xl max-h-[78vh] flex flex-col animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[46px] daman-gradient px-4 flex items-center justify-between text-white shrink-0">
              <span className="text-[15.5px] font-bold capitalize">
                {historyModal === "allBets" ? "Game History" : historyModal}
              </span>
              <button type="button" onClick={() => setHistoryModal(null)} aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3.5 overflow-y-auto space-y-2 text-[12.5px]">
              {historyModal === "deposits" &&
                (userDeposits.length === 0 ? (
                  <div className="py-10 text-center text-[#768096]">No deposit history yet.</div>
                ) : (
                  userDeposits.map((d) => (
                    <div
                      key={d.id}
                      className="bg-[#f7f8ff] rounded-[10px] p-3 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#1e2637]">
                          ₹{d.amount.toLocaleString("en-IN")} ({d.network})
                        </div>
                        <div className="text-[11px] text-[#768096]">{d.id}</div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                          d.status === "PENDING"
                            ? "bg-[#fff7ea] text-[#feaa57]"
                            : d.status === "REJECTED"
                            ? "bg-[#fff1f1] text-[#fb5b5b]"
                            : "bg-[#ecfdf3] text-[#18b660]"
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>
                  ))
                ))}

              {historyModal === "withdrawals" &&
                (userWithdrawals.length === 0 ? (
                  <div className="py-10 text-center text-[#768096]">No withdraw history yet.</div>
                ) : (
                  userWithdrawals.map((w) => (
                    <div
                      key={w.id}
                      className="bg-[#f7f8ff] rounded-[10px] p-3 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#1e2637]">
                          ₹{w.amount.toLocaleString("en-IN")} ({w.network})
                        </div>
                        <div className="text-[11px] text-[#768096] truncate max-w-[190px]">
                          {w.targetAddress}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                          w.status === "PENDING"
                            ? "bg-[#fff7ea] text-[#feaa57]"
                            : w.status === "REJECTED"
                            ? "bg-[#fff1f1] text-[#fb5b5b]"
                            : "bg-[#ecfdf3] text-[#18b660]"
                        }`}
                      >
                        {w.status}
                      </span>
                    </div>
                  ))
                ))}

              {(historyModal === "allBets" || historyModal === "transactions") &&
                (userBets.length === 0 ? (
                  <div className="py-10 text-center text-[#768096]">No records yet.</div>
                ) : (
                  userBets.map((b) => (
                    <div
                      key={b.id}
                      className="bg-[#f7f8ff] rounded-[10px] p-3 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#1e2637]">{b.gameName}</div>
                        <div className="text-[11px] text-[#768096]">
                          #{b.roundNumber} • {b.choice} • ₹{b.wager}
                        </div>
                      </div>
                      <span
                        className={`font-bold tabular-nums ${
                          b.isWin ? "text-[#18b660]" : "text-[#fb5b5b]"
                        }`}
                      >
                        {b.isWin ? `+₹${b.payout}` : `-₹${b.wager}`}
                      </span>
                    </div>
                  ))
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Service Modal */}
      {serviceModal && (
        <div
          className="fixed inset-0 z-[480] bg-black/55 flex items-center justify-center p-5"
          onClick={() => {
            setServiceModal(null);
            setTicketNotice("");
          }}
        >
          <div
            className="w-full max-w-[330px] bg-white rounded-[14px] overflow-hidden shadow-2xl animate-popup-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[46px] daman-gradient px-4 flex items-center justify-between text-white">
              <span className="text-[15.5px] font-bold capitalize">
                {serviceModal === "stats"
                  ? "Game Statistics"
                  : serviceModal === "coupons"
                  ? "My Top-Up Coupons"
                  : serviceModal}
              </span>
              <button type="button" onClick={() => setServiceModal(null)} aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 text-[13px] text-[#768096] space-y-3">
              {serviceModal === "settings" && (
                <div className="space-y-2 text-[#1e2637]">
                  <div className="flex justify-between py-1.5 border-b border-[#f0f2f7]">
                    <span className="text-[#768096]">Nickname</span>
                    <span className="font-semibold">{displayName}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#f0f2f7]">
                    <span className="text-[#768096]">UID</span>
                    <span className="font-semibold tabular-nums">{uid}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-[#768096]">Status</span>
                    <span className="font-semibold text-[#18b660]">{user?.status || "ACTIVE"}</span>
                  </div>
                </div>
              )}

              {serviceModal === "feedback" && (
                <form onSubmit={handleCreateTicket} className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="Subject"
                    className="w-full h-[40px] px-3 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1] text-[#1e2637]"
                  />
                  <textarea
                    required
                    rows={3}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder="Write your feedback..."
                    className="w-full p-3 rounded-[10px] bg-[#f7f8ff] border border-[#e1e1e1] text-[#1e2637]"
                  />
                  <button
                    type="submit"
                    className="w-full h-[38px] rounded-full daman-gradient text-white font-bold"
                  >
                    Submit Feedback
                  </button>
                  {ticketNotice && (
                    <div className="text-[#18b660] text-center font-semibold">{ticketNotice}</div>
                  )}
                </form>
              )}

              {serviceModal === "service" && (
                <div className="space-y-2 text-center">
                  <p>24/7 Official Support Handle:</p>
                  <div className="bg-[#f7f8ff] p-3 rounded-[10px] font-mono text-[#f95959] font-bold">
                    {store?.platform.supportHandle || "@ZayranSupportDemo"}
                  </div>
                </div>
              )}

              {serviceModal === "stats" && (
                <div className="grid grid-cols-2 gap-2 text-center text-[#1e2637]">
                  <div className="p-3 rounded-[10px] bg-[#f7f8ff]">
                    <div className="text-[11px] text-[#768096]">Total Bets</div>
                    <div className="text-[16px] font-bold tabular-nums">{userBets.length}</div>
                  </div>
                  <div className="p-3 rounded-[10px] bg-[#f7f8ff]">
                    <div className="text-[11px] text-[#768096]">Wins</div>
                    <div className="text-[16px] font-bold text-[#18b660] tabular-nums">
                      {userBets.filter((b) => b.isWin).length}
                    </div>
                  </div>
                </div>
              )}

              {serviceModal === "coupons" && (
                <div className="text-center py-4">No active top-up coupons available right now.</div>
              )}

              {serviceModal === "guide" && (
                <p className="leading-relaxed">
                  Open Win Go or any game from Home, pick your amount, and place a prediction before
                  countdown lock. Check Game History anytime in your Account tab.
                </p>
              )}

              {serviceModal === "about" && (
                <p className="leading-relaxed">
                  ZayranClub operates in virtual-credit demo mode ({store?.platform.usdtNetworkMode || "TESTNET_SANDBOX"}).
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <LanguageModal
        open={langOpen}
        value={lang}
        onSelect={setLang}
        onClose={() => setLangOpen(false)}
      />
    </div>
  );
}
