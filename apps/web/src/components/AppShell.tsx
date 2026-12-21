"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  ShoppingBag,
  Diamond,
  Wallet,
  UserCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdminPage = pathname.startsWith("/admin");
  const isCustomArena =
    pathname === "/games/big-small" ||
    pathname === "/games/aviator" ||
    pathname === "/games/chicken-road" ||
    pathname === "/games/lucky-jet" ||
    pathname === "/games/tower-rush";
  const isGamePage = pathname.startsWith("/games/");
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      try {
        setIsLoggedIn(Boolean(localStorage.getItem("zayran_user")));
      } catch {
        setIsLoggedIn(false);
      }
    };
    checkAuth();
    window.addEventListener("zayran-auth-change", checkAuth);
    return () => window.removeEventListener("zayran-auth-change", checkAuth);
  }, [pathname]);

  if (isAdminPage) {
    return <div className="min-h-screen w-full bg-[#f4f6fb] text-[#1e2637]">{children}</div>;
  }

  if (isCustomArena) {
    return (
      <div className="min-h-screen bg-[#8a8f9e] text-white flex justify-center">
        <div className="w-full max-w-[430px] min-h-screen bg-[#15151a] flex flex-col relative shadow-2xl">
          {children}
        </div>
      </div>
    );
  }

  const pageTitle =
    pathname === "/wallet"
      ? "Wallet Management"
      : pathname === "/rewards"
      ? "Activity Management"
      : pathname === "/referrals"
      ? "Promotion Management"
      : pathname === "/history"
      ? "Bet History"
      : pathname === "/lobby"
      ? "Games Lobby"
      : "Zayran Club";

  return (
    <div className="min-h-screen bg-[#8a8f9e] text-white flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-[#1f1f1f] flex flex-col relative shadow-2xl">
        {/* Top Orange Gradient Navbar (matching zanthium.online/User/*) */}
        <header className="sticky top-0 z-40 h-12 px-3.5 flex items-center justify-between zanthium-orange-gradient text-white">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-7 h-7 rounded-full border-[1.5px] border-white flex items-center justify-center hover:bg-white/15 transition"
            aria-label="Back"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>

          <Link href="/" className="font-medium text-base tracking-wide text-white">
            {pageTitle}
          </Link>

          <div className="flex items-center gap-2">
            {pathname === "/" && !isLoggedIn ? (
              <Link
                href="/login"
                className="px-2.5 py-1 rounded-full bg-white/20 text-white text-[11px] font-bold hover:bg-white/30 transition"
              >
                Log in
              </Link>
            ) : pathname === "/" ? (
              <Link
                href="/lobby"
                className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition"
                aria-label="Games"
              >
                <Download className="w-4 h-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => router.forward()}
                className="w-7 h-7 rounded-full border-[1.5px] border-white flex items-center justify-center hover:bg-white/15 transition"
                aria-label="Forward"
              >
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className={`flex-1 ${isGamePage || isAuthPage ? "pb-8" : "pb-24"}`}>{children}</main>

        {/* 5-Tab Notched Dark Bottom Navigation (matching tabBarBg-301df93c.png) */}
        {!isGamePage && !isAuthPage && (
          <nav className="fixed bottom-0 w-full max-w-[430px] z-40 h-[66px] flex items-end justify-around pb-1.5 px-1">
            {/* Curved notched black SVG backdrop */}
            <svg
              viewBox="0 0 430 74"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_-4px_12px_rgba(0,0,0,0.45)]"
              aria-hidden="true"
            >
              <path
                d="M0,16 L160,16 C174,16 179,0 215,0 C251,0 256,16 270,16 L430,16 L430,74 L0,74 Z"
                fill="#0b0b0c"
              />
            </svg>

            <Link
              href="/"
              className={`relative z-10 flex flex-col items-center gap-0.5 text-[11px] w-16 ${
                pathname === "/" ? "text-[#1677ff] font-semibold" : "text-[#a6a9ae]"
              }`}
            >
              <Home className="w-5 h-5" />
              <span>Home</span>
            </Link>

            <Link
              href="/rewards"
              className={`relative z-10 flex flex-col items-center gap-0.5 text-[11px] w-16 ${
                pathname === "/rewards" ? "text-[#1677ff] font-semibold" : "text-[#a6a9ae]"
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Activity</span>
            </Link>

            <Link
              href="/referrals"
              className="relative z-10 flex flex-col items-center -mt-6 w-16"
            >
              <div
                className={`w-[50px] h-[50px] rounded-full flex items-center justify-center border-[3px] border-[#0b0b0c] shadow-[0_0_12px_rgba(22,119,255,0.45)] ${
                  pathname === "/referrals" ? "bg-[#2589ff]" : "bg-[#1677ff]"
                }`}
              >
                <Diamond className="w-6 h-6 text-[#0b0b0c] stroke-[2.4]" />
              </div>
              <span
                className={`text-[11px] mt-0.5 ${
                  pathname === "/referrals" ? "text-[#1677ff] font-semibold" : "text-[#a6a9ae]"
                }`}
              >
                Promotion
              </span>
            </Link>

            <Link
              href="/wallet"
              className={`relative z-10 flex flex-col items-center gap-0.5 text-[11px] w-16 ${
                pathname === "/wallet" ? "text-[#1677ff] font-semibold" : "text-[#a6a9ae]"
              }`}
            >
              <Wallet className="w-5 h-5" />
              <span>Wallet</span>
            </Link>

            <Link
              href="/profile"
              className={`relative z-10 flex flex-col items-center gap-0.5 text-[11px] w-16 ${
                pathname === "/profile" ? "text-[#1677ff] font-semibold" : "text-[#a6a9ae]"
              }`}
            >
              <UserCircle2 className="w-5 h-5" />
              <span>Account</span>
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}
