export default function HistoryPage() {
  const rows = [
    { game: "Royal Big Small", choice: "BIG", wager: "100 ZC", payout: "196 ZC", status: "WON" },
    { game: "Royal Ascent Crash", choice: "2.40x", wager: "100 ZC", payout: "240 ZC", status: "WON" },
    { game: "Vault Mines", choice: "3 Mines", wager: "50 ZC", payout: "0 ZC", status: "LOST" },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold gold-text">Game History</h1>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div
            key={i}
            className="p-4 rounded-xl bg-[#12161f] border border-amber-500/15 flex items-center justify-between text-xs"
          >
            <div>
              <div className="font-bold text-zinc-200">{r.game}</div>
              <div className="text-zinc-400">Choice: {r.choice} • Wager: {r.wager}</div>
            </div>
            <div className="text-right">
              <div className="font-bold text-amber-300">{r.payout}</div>
              <div className={r.status === "WON" ? "text-emerald-400" : "text-red-400"}>
                {r.status}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
