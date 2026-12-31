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
} from "lucide-react";
import {
  ZayranUser,
  getSessionUser,
  isAdminRole,
  isRootAdminRole,
  setSessionUser,
} from "@/lib/zayran-store";
import {
  computeUserVipInfo,
  getUserExt,
  loadBdgExt,
  updateUserExt,
} from "@/lib/bdg-referral";
import { PORTAL_PATHS } from "@/lib/portal-paths";
import { LanguageModal } from "./LanguageModal";

export function AccountView() {
  const router = useRouter();
  const [user, setUser] = useState<ZayranUser | null>(null);
  const [guestBalance, setGuestBalance] = useState(333.15);
  const [avatar, setAvatar] = useState("/daman/avatars/1.png");
  const [safeBalance, setSafeBalance] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [couponCount, setCouponCount] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [langOpen, setLangOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const sync = () => {
    try {
      const s = getSessionUser();
      setUser(s);
      const ext = loadBdgExt();
      const uExt = getUserExt(ext, s?.id);
      setAvatar(uExt.avatar || "/daman/avatars/1.png");
      setSafeBalance(uExt.safeBalance || 0);
      setUnreadCount(uExt.notifications.filter((n) => n.tab === "notification" && !n.read).length);
      setCouponCount(uExt.coupons.filter((c) => c.status === "UNUSED").length);
      setLang(uExt.language || "en");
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
    window.addEventListener("zayran-bdg-ext-change", sync);
    return () => {
      window.removeEventListener("zayran-auth-change", sync);
      window.removeEventListener("zayran-store-change", sync);
      window.removeEventListener("zayran-bdg-ext-change", sync);
    };
  }, []);

  const displayName = user?.displayName || "MEMBERNNG";
  const uid = user?.uid || "1293786";
  const balance = user?.balance ?? guestBalance;
  const vip = computeUserVipInfo(Number(user?.totalWager || 0));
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

  const handleSelectLang = (next: "en" | "hi") => {
    setLang(next);
    updateUserExt(user?.id, (prev) => ({ ...prev, language: next }));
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

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-6">
      {/* Curved Coral Header */}
      <section className="daman-gradient rounded-b-[32px] px-4 pt-6 pb-[106px] text-white">
        <div className="flex items-center gap-3.5">
          <Link href="/main/settings" className="shrink-0">
            <img
              src={avatar}
              alt="Avatar"
              className="w-[74px] h-[74px] rounded-full object-cover border-2 border-white/70 shadow-md"
            />
          </Link>
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[16px] font-bold tracking-wide truncate">{displayName}</span>
              <Link
                href="/vip"
                className="px-2 py-0.5 rounded-full bg-white/25 border border-white/40 text-[10.5px] font-black"
              >
                {vip.current.name}
              </Link>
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
              { label: "VIP", href: "/vip", icon: Crown, bg: "bg-[#ecfdf3]", color: "text-[#18b660]" },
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
          href="/main/safe"
          className="bg-white rounded-[11px] p-3.5 shadow-[0_2px_8px_rgba(30,38,55,0.04)] flex items-center gap-3"
        >
          <div className="w-[46px] h-[46px] rounded-[12px] bg-[#fff5e8] text-[#feaa57] flex items-center justify-center shrink-0">
            <Vault className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-[#1e2637]">Safe</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#feaa57] text-white text-[11.5px] font-semibold tabular-nums">
                ₹{safeBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <p className="text-[11px] text-[#768096] mt-0.5 leading-snug">
              The daily interest rate is 0.1%, and the income is calculated once every 1 minutes.
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#b6bcc8] shrink-0" />
        </Link>

        {/* 2x2 Financial History Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { title: "Game History", sub: "My game history", href: "/main/bet-records", icon: History, color: "text-[#6ea8f4]", bg: "bg-[#eef5ff]" },
            { title: "Transaction", sub: "My transaction history", href: "/main/transactions", icon: Receipt, color: "text-[#18b660]", bg: "bg-[#ecfdf3]" },
            { title: "Deposit", sub: "My deposit history", href: "/main/deposit-history", icon: ArrowDownCircle, color: "text-[#f95959]", bg: "bg-[#fff1f0]" },
            { title: "Withdraw", sub: "My withdraw history", href: "/main/withdraw-history", icon: ArrowUpCircle, color: "text-[#feaa57]", bg: "bg-[#fff7ea]" },
          ].map((tile) => {
            const Icon = tile.icon;
            return (
              <Link
                key={tile.title}
                href={tile.href}
                className="bg-white rounded-[8px] p-3 shadow-[0_1px_5px_rgba(30,38,55,0.04)] flex items-center gap-2.5 text-left active:scale-[0.98] transition"
              >
                <div className={`w-[38px] h-[38px] rounded-[10px] ${tile.bg} ${tile.color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#1e2637] leading-tight">{tile.title}</div>
                  <div className="text-[10.5px] text-[#768096] leading-tight mt-0.5">{tile.sub}</div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Menu List */}
        <div className="bg-white rounded-[11px] divide-y divide-[#f0f2f7] shadow-[0_1px_5px_rgba(30,38,55,0.04)] overflow-hidden">
          <Link href="/main/messages" className="w-full px-3.5 py-3.5 flex items-center justify-between text-[14px] text-[#1e2637]">
            <span className="flex items-center gap-3">
              <Bell className="w-[21px] h-[21px] text-[#f95959]" />
              <span>Notification</span>
            </span>
            <span className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#fb5b5b] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
            </span>
          </Link>

          <Link href="/activity/gifts" className="w-full px-3.5 py-3.5 flex items-center justify-between text-[14px] text-[#1e2637]">
            <span className="flex items-center gap-3">
              <Gift className="w-[21px] h-[21px] text-[#f95959]" />
              <span>Gifts</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
          </Link>

          <Link href="/main/coupons" className="w-full px-3.5 py-3.5 flex items-center justify-between text-[14px] text-[#1e2637]">
            <span className="flex items-center gap-3">
              <Ticket className="w-[21px] h-[21px] text-[#f95959]" />
              <span>My Top-Up Coupons</span>
            </span>
            <span className="flex items-center gap-1.5 text-[12px] text-[#768096]">
              {couponCount > 0 && <span className="font-bold text-[#f95959]">{couponCount}</span>}
              <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
            </span>
          </Link>

          <Link href="/main/stats" className="w-full px-3.5 py-3.5 flex items-center justify-between text-[14px] text-[#1e2637]">
            <span className="flex items-center gap-3">
              <BarChart2 className="w-[21px] h-[21px] text-[#f95959]" />
              <span>Game statistics</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
          </Link>

          <button
            type="button"
            onClick={() => setLangOpen(true)}
            className="w-full px-3.5 py-3.5 flex items-center justify-between text-[14px] text-[#1e2637]"
          >
            <span className="flex items-center gap-3">
              <Globe className="w-[21px] h-[21px] text-[#f95959]" />
              <span>Language</span>
            </span>
            <span className="flex items-center gap-1.5 text-[12.5px] text-[#768096]">
              <span>{lang === "en" ? "English" : "हिंदी"}</span>
              <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
            </span>
          </button>
        </div>

        {/* Service Center 3x2 Grid */}
        <div className="bg-white rounded-[11px] p-4 shadow-[0_1px_5px_rgba(30,38,55,0.04)] space-y-4">
          <h2 className="text-[15.5px] font-semibold text-[#1e2637]">Service center</h2>
          <div className="grid grid-cols-3 gap-y-4 gap-x-2 text-center">
            {[
              { label: "Settings", href: "/main/settings", icon: Settings },
              { label: "Feedback", href: "/main/feedback", icon: MessageSquare },
              { label: "Announcement", href: "/main/messages?tab=site", icon: Megaphone },
              { label: "Customer Service", href: "/promotion/service", icon: Headphones },
              { label: "Beginner's Guide", href: "/main/guide", icon: BookOpen },
              { label: "About us", href: "/main/About", icon: Info },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex flex-col items-center gap-1.5 text-[11.5px] text-[#768096] active:scale-95 transition"
                >
                  <div className="w-[36px] h-[36px] rounded-full bg-[#fff1f0] text-[#f95959] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="leading-tight">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Log out button */}
        <button
          type="button"
          onClick={handleLogoutClick}
          className="w-full h-[42px] rounded-full border border-[#f95959] bg-[#f7f8ff] text-[#f95959] text-[15.5px] font-medium flex items-center justify-center gap-2 hover:bg-[#fff1f0] transition"
        >
          <Power className="w-4 h-4" />
          <span>{user ? "Log out" : "Log in"}</span>
        </button>
      </div>

      {/* Logout Confirmation Popup */}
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
            <h3 className="mt-5 text-[19px] font-bold text-[#1e2637]">Do you want to log out?</h3>
            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={confirmLogout}
                className="w-full h-[44px] rounded-full daman-gradient text-white text-[16px] font-medium shadow-[0_4px_12px_rgba(249,89,89,0.28)]"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="w-full h-[44px] rounded-full border border-[#f95959] bg-white text-[#f95959] text-[16px] font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <LanguageModal
        open={langOpen}
        value={lang}
        onSelect={handleSelectLang}
        onClose={() => setLangOpen(false)}
      />
    </div>
  );
}
