import Link from "next/link";
import { Sparkles, ArrowRight, Dices, Rocket, Spade, Bomb } from "lucide-react";

const games = [
  {
    slug: "big-small",
    name: "Royal Big Small",
    desc: "Server-authoritative 3-dice prediction with instant demo settlement.",
    icon: Dices,
    tag: "1.96x Payout",
  },
  {
    slug: "crash",
    name: "Royal Ascent Crash",
    desc: "Real-time WebSocket multiplier curve. Cash out before the crash.",
    icon: Rocket,
    tag: "Up to 1000x",
  },
  {
    slug: "andar-bahar",
    name: "Dubai Andar Bahar",
    desc: "Classic 52-card CSPRNG shuffle with live Andar/Bahar dealing.",
    icon: Spade,
    tag: "Classic",
  },
  {
    slug: "mines",
    name: "Vault Mines",
    desc: "5×5 royal vault grid. Reveal safe gems and cash out anytime.",
    icon: Bomb,
    tag: "5×5 Grid",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl p-6 md:p-10 bg-gradient-to-br from-[#171c28] via-[#12161f] to-[#090b0f] border border-amber-500/25">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-medium mb-4">
          <Sparkles className="w-3.5 h-3.5" /> Dubai Luxury Virtual Gaming
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3">
          Experience <span className="gold-text">Royal Precision</span>
        </h1>
        <p className="text-zinc-400 max-w-2xl text-sm md:text-base mb-6">
          Play four original, provably fair virtual-credit games powered by cryptographically secure
          server-side randomness. Non-redeemable demo credits only.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/lobby"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gold-gradient text-black font-bold text-sm"
          >
            Enter Gaming Lobby <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/wallet"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#171c28] border border-amber-500/30 text-amber-200 font-semibold text-sm"
          >
            View Virtual Wallet
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Virtual Balance", value: "10,000.00 ZC" },
          { label: "Total Rewards", value: "1,250.00 ZC" },
          { label: "Referrals", value: "14 Players" },
          { label: "Game Rounds", value: "86 Rounds" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="p-4 rounded-xl bg-[#12161f] border border-amber-500/15"
          >
            <div className="text-xs text-zinc-400">{stat.label}</div>
            <div className="text-lg md:text-xl font-bold text-amber-300 mt-1">{stat.value}</div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Featured Original Games</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {games.map((g) => {
            const Icon = g.icon;
            return (
              <Link
                key={g.slug}
                href={`/games/${g.slug}`}
                className="group p-5 rounded-2xl bg-[#12161f] border border-amber-500/15 hover:border-amber-400/50 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-300">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 font-medium">
                      {g.tag}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg group-hover:text-amber-300 transition">
                    {g.name}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1.5">{g.desc}</p>
                </div>
                <div className="mt-5 text-xs font-semibold text-amber-300 flex items-center gap-1">
                  Play Demo <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
