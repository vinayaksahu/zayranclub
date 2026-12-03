import Link from "next/link";

const games = [
  { slug: "big-small", name: "Royal Big Small", desc: "3-Dice prediction • 1.96x" },
  { slug: "crash", name: "Royal Ascent Crash", desc: "WebSocket multiplier • Up to 1000x" },
  { slug: "andar-bahar", name: "Dubai Andar Bahar", desc: "52-card CSPRNG shuffle" },
  { slug: "mines", name: "Vault Mines", desc: "5×5 progressive multiplier grid" },
];

export default function LobbyPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold gold-text">Gaming Lobby</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {games.map((g) => (
          <Link
            key={g.slug}
            href={`/games/${g.slug}`}
            className="p-6 rounded-2xl bg-[#12161f] border border-amber-500/20 hover:border-amber-400/50 transition"
          >
            <h2 className="text-lg font-bold text-amber-300">{g.name}</h2>
            <p className="text-xs text-zinc-400 mt-1">{g.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
