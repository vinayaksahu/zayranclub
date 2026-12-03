"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Crown,
  Gamepad2,
  Wallet,
  Gift,
  Users,
  History,
  Bell,
  Headphones,
  User,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: Crown },
  { href: "/lobby", label: "Lobby", icon: Gamepad2 },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/rewards", label: "Rewards", icon: Gift },
  { href: "/referrals", label: "Referrals", icon: Users },
  { href: "/earnings", label: "Earnings", icon: TrendingUp },
  { href: "/history", label: "History", icon: History },
  { href: "/notifications", label: "Alerts", icon: Bell },
  { href: "/support", label: "Support", icon: Headphones },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#090b0f] text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 flex-col border-r border-amber-500/15 bg-[#12161f] p-4">
        <Link href="/" className="flex items-center gap-2.5 px-2 py-3 mb-6">
          <div className="h-9 w-9 rounded-xl gold-gradient flex items-center justify-center text-black font-bold">
            Z
          </div>
          <div>
            <div className="text-lg font-bold tracking-wide gold-text">ZAYRAN CLUB</div>
            <div className="text-[10px] uppercase tracking-widest text-amber-400/70">
              Dubai Royal Gaming
            </div>
          </div>
        </Link>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                  active
                    ? "bg-amber-500/15 text-amber-300 border border-amber-500/30 font-medium"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/80">
          Demo Mode Active: Non-redeemable virtual credits only.
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col pb-20 md:pb-0">
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 md:px-8 py-3.5 border-b border-amber-500/15 bg-[#090b0f]/90 backdrop-blur">
          <div className="md:hidden flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg gold-gradient flex items-center justify-center text-black font-bold text-sm">
              Z
            </div>
            <span className="font-bold gold-text">ZAYRAN CLUB</span>
          </div>
          <div className="hidden md:block text-sm text-zinc-400">
            Welcome to <span className="text-amber-300 font-medium">ZayranClub</span> — Virtual Demo Edition
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/wallet"
              className="px-3 py-1.5 rounded-lg bg-[#171c28] border border-amber-500/30 text-xs font-semibold text-amber-300"
            >
              10,000.00 ZC
            </Link>
            <Link
              href="/login"
              className="px-3 py-1.5 rounded-lg gold-gradient text-black text-xs font-bold"
            >
              Sign In
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex justify-around items-center bg-[#12161f]/95 backdrop-blur border-t border-amber-500/20 py-2">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 text-[11px] ${
                active ? "text-amber-300" : "text-zinc-400"
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
