"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ChevronLeft, ShieldCheck } from "lucide-react";
import { BottomNav } from "@/components/daman/BottomNav";
import { PopupQueue } from "@/components/daman/PopupQueue";
import { PORTAL_PATHS, isMemberAuthPath, isSecretAdminPath } from "@/lib/portal-paths";
import { exitImpersonation, getImpersonatingAdmin } from "@/lib/bdg-referral";
import { getSessionUser, isRootAdminRole, type ZayranUser } from "@/lib/zayran-store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [impersonatingAdmin, setImpersonatingAdmin] = useState<ZayranUser | null>(null);
  const [viewingUser, setViewingUser] = useState<ZayranUser | null>(null);

  useEffect(() => {
    const sync = () => {
      setImpersonatingAdmin(getImpersonatingAdmin());
      setViewingUser(getSessionUser());
    };
    sync();
    window.addEventListener("zayran-auth-change", sync);
    return () => window.removeEventListener("zayran-auth-change", sync);
  }, [pathname]);

  const handleReturnToAdmin = () => {
    const admin = exitImpersonation();
    const target = isRootAdminRole(admin?.role)
      ? PORTAL_PATHS.superRootPanel
      : PORTAL_PATHS.adminPanel;
    router.push(target);
  };

  const isAdminPage =
    isSecretAdminPath(pathname) ||
    pathname === PORTAL_PATHS.superRootLogin ||
    pathname === PORTAL_PATHS.adminLogin ||
    pathname === PORTAL_PATHS.adminRecover;
  const isCustomArena =
    pathname === "/games/big-small" ||
    pathname === "/games/aviator" ||
    pathname === "/games/chicken-road" ||
    pathname === "/games/lucky-jet" ||
    pathname === "/games/tower-rush";
  const isGamePage = pathname.startsWith("/games/");

  const isDamanCoreRoute =
    pathname === "/" ||
    isMemberAuthPath(pathname) ||
    pathname === "/activity" ||
    pathname === "/rewards" ||
    pathname === "/promotion" ||
    pathname === "/referrals" ||
    pathname === "/main" ||
    pathname === "/main/About" ||
    pathname === "/main/About/AboutDetail" ||
    pathname === "/home/AllGames" ||
    pathname === "/profile" ||
    pathname === "/turntable";

  const showBottomNav =
    pathname === "/" ||
    pathname === "/activity" ||
    pathname === "/rewards" ||
    pathname === "/promotion" ||
    pathname === "/referrals" ||
    pathname === "/main" ||
    pathname === "/profile";

  if (isAdminPage) {
    return <div className="min-h-screen w-full bg-[#f4f6fb] text-[#1e2637]">{children}</div>;
  }

  if (isCustomArena) {
    const isWinGo = pathname === "/games/big-small";
    return (
      <div
        className={`min-h-screen text-white flex justify-center ${
          isWinGo ? "bg-[#9195a3]" : "bg-[#8a8f9e]"
        }`}
      >
        <div
          className={`w-full max-w-[430px] min-h-screen flex flex-col relative shadow-2xl ${
            isWinGo ? "bg-[#242424]" : "bg-[#15151a]"
          }`}
        >
          {children}
        </div>
      </div>
    );
  }

  const secondaryTitle =
    pathname === "/wallet"
      ? "Wallet"
      : pathname === "/history"
      ? "Game History"
      : pathname === "/lobby"
      ? "Games Lobby"
      : pathname === "/privacy-agreement"
      ? "Privacy Agreement"
      : "Zayran Club";

  return (
    <div className="min-h-screen bg-[#9195a3] text-[#1e2637] flex justify-center">
      <div
        className={`w-full max-w-[400px] min-h-screen flex flex-col relative shadow-[0_0_24px_rgba(0,0,0,0.18)] ${
          isGamePage ? "bg-[#1f1f1f] text-white" : "bg-[#f7f8ff] text-[#1e2637]"
        }`}
      >
        {impersonatingAdmin && (
          <div className="sticky top-0 z-[500] bg-slate-900 text-white px-3 py-2 flex items-center justify-between gap-2 text-[11px] border-b border-amber-400/40">
            <span className="flex items-center gap-1.5 truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">
                Viewing: <strong>{viewingUser?.displayName || viewingUser?.uid || "User"}</strong>
              </span>
            </span>
            <button
              type="button"
              onClick={handleReturnToAdmin}
              className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-900 font-bold text-[10px] inline-flex items-center gap-1 shrink-0"
            >
              <ArrowLeft className="w-3 h-3" /> Admin
            </button>
          </div>
        )}
        {/* Render simple coral header ONLY on secondary non-core pages */}
        {!isDamanCoreRoute && (
          <header className="sticky top-0 z-40 h-[49px] px-3 flex items-center justify-between daman-gradient text-white">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-8 h-8 flex items-center justify-center rounded-full active:bg-white/15"
              aria-label="Back"
            >
              <ChevronLeft className="w-[22px] h-[22px] stroke-[2.2]" />
            </button>
            <Link href="/" className="font-semibold text-[16px] text-white">
              {secondaryTitle}
            </Link>
            <div className="w-8" />
          </header>
        )}

        <main className={`flex-1 ${showBottomNav ? "pb-[84px]" : ""}`}>{children}</main>

        {showBottomNav && <BottomNav />}
        <PopupQueue />
      </div>
    </div>
  );
}
