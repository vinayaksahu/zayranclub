import Link from "next/link";
import { User, Wallet, History, Bell, Headphones, ShieldCheck } from "lucide-react";

const menu = [
  { href: "/wallet", label: "My Wallet", icon: Wallet },
  { href: "/history", label: "Game History", icon: History },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/support", label: "Customer Support", icon: Headphones },
  { href: "/admin", label: "Admin Console", icon: ShieldCheck },
];

export default function ProfilePage() {
  return (
    <div className="space-y-5">
      <div className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/25 flex items-center gap-4">
        <div className="h-14 w-14 rounded-2xl gold-gradient flex items-center justify-center text-black">
          <User className="w-7 h-7" />
        </div>
        <div>
          <div className="text-lg font-bold gold-text">Royal Demo Player</div>
          <div className="text-xs text-zinc-400">UID: ZC-939915 • VIP Tier: GOLD</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {menu.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.href}
              href={m.href}
              className="p-4 rounded-xl bg-[#12161f] border border-amber-500/15 hover:border-amber-400/40 flex items-center gap-3 text-sm font-medium"
            >
              <Icon className="w-5 h-5 text-amber-300" />
              {m.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
