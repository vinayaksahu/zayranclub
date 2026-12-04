"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Gift, Users, Wallet, User, Sparkles } from "lucide-react";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#050608] text-zinc-100 flex justify-center">
      {/* Centered Mobile-First App Container (matches reference 430px shell) */}
      <div className="w-full max-w-[440px] min-h-screen bg-[#0b0e14] border-x border-amber-500/15 flex flex-col relative shadow-2xl">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 px-4 py-3 bg-[#12161f]/95 backdrop-blur border-b border-amber-500/15 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg gold-gradient flex items-center justify-center text-black font-black text-xs">
              Z
            </div>
            <span className="font-extrabold tracking-wide gold-text text-base">ZayranClub</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="px-3 py-1 rounded-lg border border-amber-500/40 text-amber-300 text-xs font-semibold"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="px-3 py-1 rounded-lg gold-gradient text-black text-xs font-bold"
            >
              Register
            </Link>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-3.5 py-4 pb-24 space-y-4">{children}</main>

        {/* 5-Tab Bottom Navigation with Raised Center Wheel */}
        <nav className="fixed bottom-0 w-full max-w-[440px] z-40 bg-[#12161f]/95 backdrop-blur border-t border-amber-500/20 px-2 py-1.5 flex items-end justify-around">
          <Link
            href="/"
            className={`flex flex-col items-center gap-0.5 text-[10px] ${
              pathname === "/" ? "text-amber-300 font-semibold" : "text-zinc-400"
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </Link>

          <Link
            href="/rewards"
            className={`flex flex-col items-center gap-0.5 text-[10px] ${
              pathname === "/rewards" ? "text-amber-300 font-semibold" : "text-zinc-400"
            }`}
          >
            <Gift className="w-5 h-5" />
            <span>Activity</span>
          </Link>

          {/* Raised Center Spin / Bonus Button */}
          <Link href="/rewards" className="flex flex-col items-center -mt-5">
            <div className="w-12 h-12 rounded-full gold-gradient p-0.5 shadow-lg shadow-amber-500/25 flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-[#12161f] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
            </div>
            <span className="text-[10px] font-bold text-amber-300 mt-0.5">Get 500</span>
          </Link>

          <Link
            href="/referrals"
            className={`flex flex-col items-center gap-0.5 text-[10px] ${
              pathname === "/referrals" ? "text-amber-300 font-semibold" : "text-zinc-400"
            }`}
          >
            <Users className="w-5 h-5" />
            <span>Promotion</span>
          </Link>

          <Link
            href="/profile"
            className={`flex flex-col items-center gap-0.5 text-[10px] ${
              pathname === "/profile" ? "text-amber-300 font-semibold" : "text-zinc-400"
            }`}
          >
            <User className="w-5 h-5" />
            <span>Account</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
