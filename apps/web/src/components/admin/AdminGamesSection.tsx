"use client";

import React, { useMemo, useState } from "react";
import {
  Gamepad2,
  Sliders,
  Power,
  History,
  Plus,
  X,
  Search,
  Dices,
  Rocket,
  Spade,
  Bomb,
  Trophy,
  Plane,
  Footprints,
  Zap,
  Building2,
} from "lucide-react";
import { GameType, ManagedGame, ZayranStoreState } from "@/lib/zayran-store";

interface AdminGamesSectionProps {
  store: ZayranStoreState;
  onUpdateGame: (gameId: string, patch: Partial<ManagedGame>) => void;
  onCreateGame: (game: ManagedGame) => void;
}

function getGameIcon(type: GameType) {
  if (type === "AVIATOR") return Plane;
  if (type === "CHICKEN_ROAD") return Footprints;
  if (type === "LUCKY_JET") return Zap;
  if (type === "TOWER_RUSH") return Building2;
  if (type === "CRASH") return Rocket;
  if (type === "ANDAR_BAHAR") return Spade;
  if (type === "MINES") return Bomb;
  if (type === "RUMMY") return Trophy;
  return Dices;
}

export function AdminGamesSection({
  store,
  onUpdateGame,
  onCreateGame,
}: AdminGamesSectionProps) {
  const [subTab, setSubTab] = useState<"catalog" | "history">("catalog");
  const [editingGame, setEditingGame] = useState<ManagedGame | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editMin, setEditMin] = useState("10");
  const [editMax, setEditMax] = useState("10000");
  const [editRtp, setEditRtp] = useState("97.0");
  const [editConfig, setEditConfig] = useState<Record<string, unknown>>({});

  // History filter
  const [historyFilter, setHistoryFilter] = useState<"ALL" | GameType>("ALL");
  const [historySearch, setHistorySearch] = useState("");

  // Add Game form
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Casino");
  const [newSlug, setNewSlug] = useState("rummy");
  const [newMin, setNewMin] = useState("10");
  const [newMax, setNewMax] = useState("10000");
  const [newRtp, setNewRtp] = useState("96.5");

  const openEditor = (g: ManagedGame) => {
    setEditingGame(g);
    setEditName(g.name);
    setEditDesc(g.description);
    setEditMin(String(g.minWager));
    setEditMax(String(g.maxWager));
    setEditRtp(String(g.rtp));
    setEditConfig({ ...g.config });
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGame) return;
    const rtpNum = Math.min(99.5, Math.max(80, Number(editRtp) || 97));
    const houseEdge = Number((100 - rtpNum).toFixed(2));
    onUpdateGame(editingGame.id, {
      name: editName.trim() || editingGame.name,
      description: editDesc.trim(),
      minWager: Math.max(1, Number(editMin) || 10),
      maxWager: Math.max(10, Number(editMax) || 10000),
      rtp: rtpNum,
      houseEdge,
      config: editConfig,
    });
    setEditingGame(null);
  };

  const handleAddGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const rtp = Number(newRtp) || 96.5;
    onCreateGame({
      id: `game-custom-${Date.now()}`,
      slug: newSlug,
      type: "RUMMY",
      name: newName.trim(),
      category: newCategory,
      description: `${newCategory} table configured via Admin Console`,
      isActive: true,
      minWager: Number(newMin) || 10,
      maxWager: Number(newMax) || 10000,
      rtp,
      houseEdge: Number((100 - rtp).toFixed(2)),
      roundsPlayed: 0,
      totalWagered: 0,
      totalPayout: 0,
      config: { provablyFairMode: "CSPRNG_AUTO" },
    });
    setShowAddModal(false);
    setNewName("");
  };

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return store.gameHistory.filter((h) => {
      if (historyFilter !== "ALL" && h.gameType !== historyFilter) return false;
      if (!q) return true;
      return (
        h.uid.toLowerCase().includes(q) ||
        h.displayName.toLowerCase().includes(q) ||
        h.gameName.toLowerCase().includes(q) ||
        h.roundNumber.includes(q)
      );
    });
  }, [store.gameHistory, historyFilter, historySearch]);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSubTab("catalog")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[40px] ${
              subTab === "catalog"
                ? "daman-gradient text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Gamepad2 className="w-4 h-4" /> Games Catalog ({store.games.length})
          </button>
          <button
            onClick={() => setSubTab("history")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[40px] ${
              subTab === "history"
                ? "daman-gradient text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <History className="w-4 h-4" /> Game Rounds History ({store.gameHistory.length})
          </button>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 min-h-[40px]"
        >
          <Plus className="w-4 h-4" /> Add Game Room
        </button>
      </div>

      {subTab === "catalog" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {store.games.map((g) => {
            const Icon = getGameIcon(g.type);
            const ggr = g.totalWagered - g.totalPayout;
            return (
              <div
                key={g.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                          g.isActive
                            ? "daman-gradient text-white shadow-xs"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-slate-900 truncate">{g.name}</h3>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {g.category} • <span className="font-mono">{g.type}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onUpdateGame(g.id, { isActive: !g.isActive })}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 shrink-0 min-h-[30px] ${
                        g.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      <Power className="w-3 h-3" /> {g.isActive ? "ACTIVE" : "PAUSED"}
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">{g.description}</p>

                  <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400">RTP / Edge</div>
                      <div className="font-bold text-slate-900 tabular-nums">
                        {g.rtp}% / {g.houseEdge}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Min–Max Bet</div>
                      <div className="font-bold text-slate-900 tabular-nums">
                        ₹{g.minWager}–{(g.maxWager / 1000).toFixed(0)}k
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Net GGR</div>
                      <div className="font-bold text-emerald-700 tabular-nums">
                        ₹{ggr.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {g.roundsPlayed.toLocaleString("en-IN")} rounds played
                  </span>
                  <button
                    onClick={() => openEditor(g)}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 min-h-[38px]"
                  >
                    <Sliders className="w-3.5 h-3.5" /> Configure Rules
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {/* History Filter */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-2.5 justify-between">
            <select
              value={historyFilter}
              onChange={(e) => setHistoryFilter(e.target.value as "ALL" | GameType)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
            >
              <option value="ALL">All Games</option>
              <option value="AVIATOR">Aviator Flight</option>
              <option value="CHICKEN_ROAD">Chicken Road</option>
              <option value="LUCKY_JET">Lucky Jet</option>
              <option value="TOWER_RUSH">Tower Rush</option>
              <option value="BIG_SMALL">Royal Big Small (Win Go)</option>
              <option value="CRASH">Royal Ascent Crash</option>
              <option value="ANDAR_BAHAR">Dubai Andar Bahar</option>
              <option value="MINES">Vault Mines</option>
              <option value="RUMMY">Royal Rummy</option>
              <option value="K3_LOTRE">K3 Lotre</option>
              <option value="FIVE_D_LOTRE">5D Lotre</option>
            </select>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search UID, player, round..."
                className="pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs w-full sm:w-64"
              />
            </div>
          </div>

          {/* Mobile History Cards */}
          <div className="grid grid-cols-1 gap-2.5 md:hidden">
            {filteredHistory.map((h) => (
              <div
                key={h.id}
                className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{h.gameName}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      h.isWin ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {h.isWin ? `+₹${h.payout}` : `-₹${h.wager}`}
                  </span>
                </div>
                <div className="text-slate-600">
                  {h.displayName} ({h.uid}) • Pick: <span className="font-semibold">{h.choice}</span>
                </div>
                <div className="text-[11px] font-mono text-slate-400 truncate">
                  Round #{h.roundNumber} • Hash {h.outcomeHash}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop/Tablet History Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Round</th>
                    <th className="py-3 px-4">Game</th>
                    <th className="py-3 px-4">Player</th>
                    <th className="py-3 px-4">Pick / Mode</th>
                    <th className="py-3 px-4 text-right">Wager</th>
                    <th className="py-3 px-4 text-right">Payout</th>
                    <th className="py-3 px-4">Outcome Hash</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredHistory.map((h) => (
                    <tr key={h.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono text-slate-600">#{h.roundNumber}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{h.gameName}</td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-800">{h.displayName}</span>
                        <span className="text-slate-400 ml-1">({h.uid})</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{h.choice}</td>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums">
                        ₹{h.wager.toLocaleString("en-IN")}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-extrabold tabular-nums ${
                          h.isWin ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {h.isWin ? `+₹${h.payout.toLocaleString("en-IN")}` : "₹0"}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400 max-w-[160px] truncate">
                        {h.outcomeHash}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Edit Game Modal */}
      {editingGame && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Configure {editingGame.name}</h3>
                <p className="text-xs text-slate-500 font-mono">{editingGame.type}</p>
              </div>
              <button
                onClick={() => setEditingGame(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Display Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Description</label>
                <input
                  type="text"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Min Wager (ZC)</label>
                  <input
                    type="number"
                    value={editMin}
                    onChange={(e) => setEditMin(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Max Wager (ZC)</label>
                  <input
                    type="number"
                    value={editMax}
                    onChange={(e) => setEditMax(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Target RTP %</label>
                  <input
                    type="number"
                    step="0.1"
                    min="80"
                    max="99.5"
                    value={editRtp}
                    onChange={(e) => setEditRtp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
              </div>

              {/* Game-Specific Rules */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="font-bold text-slate-800">Game Engine Rules</div>
                {editingGame.type === "BIG_SMALL" && (
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Big/Small Mult</label>
                      <input
                        type="number"
                        step="0.01"
                        value={Number(editConfig.bigSmallMultiplier ?? 1.96)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, bigSmallMultiplier: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Number Mult</label>
                      <input
                        type="number"
                        step="0.1"
                        value={Number(editConfig.numberMultiplier ?? 9.0)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, numberMultiplier: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Violet Mult</label>
                      <input
                        type="number"
                        step="0.1"
                        value={Number(editConfig.violetMultiplier ?? 4.5)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, violetMultiplier: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                  </div>
                )}

                {editingGame.type === "CRASH" && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Max Multiplier Cap</label>
                      <input
                        type="number"
                        value={Number(editConfig.maxMultiplierCap ?? 1000)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, maxMultiplierCap: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Instant Crash %</label>
                      <input
                        type="number"
                        step="0.5"
                        value={Number(editConfig.instantCrashPct ?? 3.0)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, instantCrashPct: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                  </div>
                )}

                {editingGame.type === "ANDAR_BAHAR" && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Andar Payout (x)</label>
                      <input
                        type="number"
                        step="0.05"
                        value={Number(editConfig.andarMultiplier ?? 1.9)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, andarMultiplier: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Bahar Payout (x)</label>
                      <input
                        type="number"
                        step="0.05"
                        value={Number(editConfig.baharMultiplier ?? 2.0)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, baharMultiplier: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                  </div>
                )}

                {editingGame.type === "MINES" && (
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Min Mines</label>
                      <input
                        type="number"
                        min="1"
                        max="23"
                        value={Number(editConfig.minMines ?? 1)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, minMines: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Max Mines</label>
                      <input
                        type="number"
                        min="2"
                        max="24"
                        value={Number(editConfig.maxMines ?? 24)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, maxMines: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Max Win Cap</label>
                      <input
                        type="number"
                        value={Number(editConfig.maxWinCap ?? 250000)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, maxWinCap: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                  </div>
                )}

                {editingGame.type === "RUMMY" && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Table Rake %</label>
                      <input
                        type="number"
                        step="0.5"
                        value={Number(editConfig.rakePercent ?? 4.0)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, rakePercent: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Turn Timer (sec)</label>
                      <input
                        type="number"
                        value={Number(editConfig.turnTimerSec ?? 30)}
                        onChange={(e) =>
                          setEditConfig({ ...editConfig, turnTimerSec: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">RNG / Fair Play Mode</label>
                  <select
                    value={String(editConfig.provablyFairMode ?? "CSPRNG_AUTO")}
                    onChange={(e) =>
                      setEditConfig({ ...editConfig, provablyFairMode: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold"
                  >
                    <option value="CSPRNG_AUTO">CSPRNG Provably Fair (Auto)</option>
                    <option value="DEMO_LOW_VOLATILITY">Demo Low-Volatility Pool</option>
                    <option value="HIGH_ROLLER_TABLE">High-Roller Table Limits</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl daman-gradient text-white font-bold text-sm"
              >
                Save Game Configuration
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Game Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Add Custom Game Room</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddGame} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Game Title</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Dubai VIP Teen Patti / Slots"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                  >
                    <option value="Rummy">Rummy</option>
                    <option value="Casino">Casino</option>
                    <option value="Slots">Slots</option>
                    <option value="Sports">Sports</option>
                    <option value="Lottery">Lottery</option>
                    <option value="Original">Original</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Route Arena</label>
                  <select
                    value={newSlug}
                    onChange={(e) => setNewSlug(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                  >
                    <option value="aviator">Aviator Flight</option>
                    <option value="chicken-road">Chicken Road</option>
                    <option value="lucky-jet">Lucky Jet</option>
                    <option value="tower-rush">Tower Rush</option>
                    <option value="rummy">Rummy Arena</option>
                    <option value="big-small">Big Small / WinGo</option>
                    <option value="crash">Crash Arena</option>
                    <option value="andar-bahar">Andar Bahar</option>
                    <option value="mines">Vault Mines</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Min Bet</label>
                  <input
                    type="number"
                    value={newMin}
                    onChange={(e) => setNewMin(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Max Bet</label>
                  <input
                    type="number"
                    value={newMax}
                    onChange={(e) => setNewMax(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">RTP %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newRtp}
                    onChange={(e) => setNewRtp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl daman-gradient text-white font-bold text-sm"
              >
                Create Game Room
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
