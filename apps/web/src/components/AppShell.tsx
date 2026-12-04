"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Gift,
  Users,
  Wallet,
  User,
  Bell,
  Headphones,
  ShieldCheck,
} from "lucide-react";

const bottomTabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/rewards", label: "Activity", icon: Gift },
  { href: "/referrals", label: "Promotion", icon: Users },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/profile", label: "Account", icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#090b0f] text-zinc-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-amber-500/20 bg-[#12161f]/95 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl gold-gradient flex items-center justify-center text-black font-black text-sm">
              Z
            </div>
            <div>
              <div className="text-base font-extrabold tracking-wide gold-text leading-none">
                ZAYRAN CLUB
              </div>
              <div className="text-[10px] text-amber-400/70 tracking-widest uppercase">
                Dubai Royal Gaming
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/notifications"
              className="p-2 rounded-xl bg-[#171c28] border border-amber-500/20 text-amber-300 hover:border-amber-400/50"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
            </Link>
            <Link
              href="/support"
              className="p-2 rounded-xl bg-[#171c28] border border-amber-500/20 text-amber-300 hover:border-amber-400/50"
              title="Customer Service"
            >
              <Headphones className="w-4 h-4" />
            </Link>
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#171c28] border border-amber-500/25 text-xs text-amber-300"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Admin
            </Link>
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-xl gold-gradient text-black text-xs font-bold"
            >
              Log in
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 pb-24">{children}</main>

      {/* 5-Tab Bottom Navigation (Reference-matched) */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-[#12161f]/95 backdrop-blur border-t border-amber-500/20">
        <div className="max-w-5xl mx-auto flex justify-around items-center py-2">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] transition ${
                  active ? "text-amber-300 font-semibold" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "text-amber-300" : ""}`} />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
