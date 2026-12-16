"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Gift, Users, User, ChevronLeft, Headphones, Volume2, Sparkles, Mail } from "lucide-react";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdminPage = pathname.startsWith("/admin");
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

  return (
    <div className="min-h-screen bg-[#9195a3] text-[#1e2637] flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-[#f7f8ff] flex flex-col relative shadow-2xl">
        {/* Top Header */}
        <header
          className={`sticky top-0 z-40 px-3.5 py-2.5 flex items-center justify-between ${
            isGamePage ? "daman-gradient text-white" : "bg-white border-b border-slate-100"
          }`}
        >
          <div className="flex items-center gap-2">
            {isGamePage && (
              <button onClick={() => router.back()} className="p-1">
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <Link href="/" className="flex items-center gap-1.5">
              <div
                className={`h-7 w-7 rounded-lg flex items-center justify-center font-black text-xs ${
                  isGamePage ? "bg-white text-[#f95959]" : "daman-gradient text-white"
                }`}
              >
                Z
              </div>
              <span
                className={`font-extrabold text-lg tracking-tight ${
                  isGamePage ? "text-white" : "text-[#f95959]"
                }`}
              >
                Zayran
              </span>
            </Link>
          </div>

          {isGamePage ? (
            <div className="flex items-center gap-3">
              <Link href="/support">
                <Headphones className="w-5 h-5 text-white" />
              </Link>
              <Volume2 className="w-5 h-5 text-white" />
            </div>
          ) : isLoggedIn ? (
            <Link href="/notifications" className="relative p-1.5 text-[#f95959]">
              <Mail className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#fb5b5b]" />
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3.5 py-1 rounded-md border border-[#f95959] text-[#f95959] text-xs font-medium"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-1 rounded-md daman-gradient text-white text-xs font-medium"
              >
                Register
              </Link>
            </div>
          )}
        </header>

        {/* Main Content */}
        <main className={`flex-1 ${isGamePage ? "pb-6" : "px-3 py-3 pb-24"} space-y-3`}>
          {children}
        </main>

        {/* 5-Tab Bottom Navigation (only visible when logged in, and hidden on game/auth screens) */}
        {isLoggedIn && !isGamePage && !isAuthPage && (
          <nav className="fixed bottom-0 w-full max-w-[430px] z-40 bg-white border-t border-slate-100 px-2 py-1.5 flex items-end justify-around shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
            <Link
              href="/"
              className={`flex flex-col items-center gap-0.5 text-[11px] ${
                pathname === "/" ? "text-[#f95959] font-semibold" : "text-slate-400"
              }`}
            >
              <Home className="w-5 h-5" />
              <span>Home</span>
            </Link>

            <Link
              href="/rewards"
              className={`flex flex-col items-center gap-0.5 text-[11px] ${
                pathname === "/rewards" ? "text-[#f95959] font-semibold" : "text-slate-400"
              }`}
            >
              <Gift className="w-5 h-5" />
              <span>Activity</span>
            </Link>

            <Link href="/rewards" className="flex flex-col items-center -mt-6">
              <div className="w-13 h-13 rounded-full bg-gradient-to-b from-[#ff9f43] to-[#f95959] p-1 shadow-lg flex items-center justify-center border-2 border-white">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-[11px] font-bold text-[#f95959] mt-0.5">Get 500</span>
            </Link>

            <Link
              href="/referrals"
              className={`flex flex-col items-center gap-0.5 text-[11px] ${
                pathname === "/referrals" ? "text-[#f95959] font-semibold" : "text-slate-400"
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Promotion</span>
            </Link>

            <Link
              href="/profile"
              className={`flex flex-col items-center gap-0.5 text-[11px] ${
                pathname === "/profile" ? "text-[#f95959] font-semibold" : "text-slate-400"
              }`}
            >
              <User className="w-5 h-5" />
              <span>Account</span>
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}
