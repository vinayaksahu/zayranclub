"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  CheckCircle2,
  XCircle,
  Plus,
  ShieldAlert,
  Copy,
  X,
  ArrowDownToLine,
  ArrowUpFromLine,
} from "lucide-react";
import {
  DepositRequestItem,
  RequestStatus,
  UsdtNetwork,
  WithdrawalRequestItem,
  ZayranStoreState,
} from "@/lib/zayran-store";

interface AdminFinanceSectionProps {
  mode: "deposits" | "withdrawals";
  store: ZayranStoreState;
  canAct?: boolean;
  onApprove: (id: string, txHash: string, notes: string) => void;
  onReject: (id: string, notes: string) => void;
  onCreateSimulated: (payload: {
    userId: string;
    network: UsdtNetwork;
    amount: number;
    targetAddress?: string;
  }) => void;
}

function reqStatusBadge(status: RequestStatus) {
  if (status === "PENDING") return "bg-amber-100 text-amber-800";
  if (status === "APPROVED" || status === "COMPLETED") return "bg-emerald-100 text-emerald-700";
  return "bg-rose-100 text-rose-700";
}

export function AdminFinanceSection({
  mode,
  store,
  canAct = true,
  onApprove,
  onReject,
  onCreateSimulated,
}: AdminFinanceSectionProps) {
  const isDeposit = mode === "deposits";
  const [statusFilter, setStatusFilter] = useState<"ALL" | RequestStatus>("ALL");
  const [networkFilter, setNetworkFilter] = useState<"ALL" | UsdtNetwork>("ALL");
  const [search, setSearch] = useState("");

  const [actionModal, setActionModal] = useState<{
    item: DepositRequestItem | WithdrawalRequestItem;
    action: "APPROVE" | "REJECT";
  } | null>(null);
  const [txHashInput, setTxHashInput] = useState("");
  const [notesInput, setNotesInput] = useState("");

  const [showSimModal, setShowSimModal] = useState(false);
  const players = store.users.filter((u) => u.role === "PLAYER");
  const [simUserId, setSimUserId] = useState(players[0]?.id || "");
  const [simNetwork, setSimNetwork] = useState<UsdtNetwork>("TRC20");
  const [simAmount, setSimAmount] = useState("2500");
  const [simAddress, setSimAddress] = useState("TUserTestnet99402ABC123");
  const [simError, setSimError] = useState("");

  const effectiveSimUserId =
    players.find((p) => p.id === simUserId)?.id || players[0]?.id || "";

  const items = isDeposit ? store.deposits : store.withdrawals;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (networkFilter !== "ALL" && item.network !== networkFilter) return false;
      if (!q) return true;
      return (
        item.uid.toLowerCase().includes(q) ||
        item.displayName.toLowerCase().includes(q) ||
        (item.txHash || "").toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [items, statusFilter, networkFilter, search]);

  const stats = useMemo(() => {
    const pending = items.filter((i) => i.status === "PENDING");
    const done = items.filter((i) => i.status === "APPROVED" || i.status === "COMPLETED");
    const rejected = items.filter((i) => i.status === "REJECTED");
    return {
      pendingCount: pending.length,
      pendingSum: pending.reduce((a, b) => a + b.amount, 0),
      doneCount: done.length,
      doneSum: done.reduce((a, b) => a + b.amount, 0),
      rejectedCount: rejected.length,
      totalCount: items.length,
    };
  }, [items]);

  const openActionModal = (
    item: DepositRequestItem | WithdrawalRequestItem,
    action: "APPROVE" | "REJECT"
  ) => {
    setActionModal({ item, action });
    setTxHashInput(
      item.txHash ||
        `0xSANDBOX_${isDeposit ? "DEP" : "WDR"}_${Math.random().toString(16).slice(2, 10).toUpperCase()}`
    );
    setNotesInput(
      action === "APPROVE"
        ? isDeposit
          ? "Verified sandbox deposit & credited wallet"
          : "Approved & settled via testnet"
        : "Rejected after compliance check"
    );
  };

  return (
    <div className="space-y-4">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Pending Queue</div>
          <div className="text-lg sm:text-xl font-extrabold text-amber-600 tabular-nums mt-1">
            {stats.pendingCount} (₹{stats.pendingSum.toLocaleString("en-IN")})
          </div>
        </div>
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">
            {isDeposit ? "Approved Deposits" : "Completed Payouts"}
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-emerald-600 tabular-nums mt-1">
            {stats.doneCount} (₹{stats.doneSum.toLocaleString("en-IN")})
          </div>
        </div>
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Rejected</div>
          <div className="text-lg sm:text-xl font-extrabold text-rose-600 tabular-nums mt-1">
            {stats.rejectedCount}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="text-[11px] font-semibold text-slate-500">
            Mode: {store.platform.usdtNetworkMode}
          </div>
          {canAct ? (
            <button
              onClick={() => {
                setSimError("");
                setShowSimModal(true);
              }}
              className="mt-1.5 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Simulate {isDeposit ? "Deposit" : "Withdrawal"}
            </button>
          ) : (
            <div className="mt-1.5 py-2 px-3 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold text-center">
              View Only
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "PENDING", "APPROVED", "COMPLETED", "REJECTED"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold min-h-[36px] ${
                statusFilter === st
                  ? "daman-gradient text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={networkFilter}
            onChange={(e) => setNetworkFilter(e.target.value as "ALL" | UsdtNetwork)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
          >
            <option value="ALL">All Networks</option>
            <option value="TRC20">USDT TRC20</option>
            <option value="BEP20">USDT BEP20</option>
          </select>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search UID, user, TxHash..."
              className="pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs w-full sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* Mobile Cards (< md) */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {filtered.map((item) => {
          const addr =
            "depositAddress" in item ? item.depositAddress : item.targetAddress;
          const isHighRisk =
            !isDeposit && item.amount >= store.platform.highRiskWithdrawalThreshold;
          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    {isDeposit ? (
                      <ArrowDownToLine className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <ArrowUpFromLine className="w-4 h-4 text-[#f95959]" />
                    )}
                    <span className="font-bold text-sm text-slate-900">
                      {item.displayName} ({item.uid})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {item.network} • {item.vipTier} • {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${reqStatusBadge(item.status)}`}>
                  {item.status}
                </span>
              </div>

              <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl">
                <span className="text-xs text-slate-500">Amount</span>
                <span className="text-base font-extrabold text-slate-900 tabular-nums">
                  ₹{item.amount.toLocaleString("en-IN")}
                </span>
              </div>

              {isHighRisk && (
                <div className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" /> High-value withdrawal review required
                </div>
              )}

              <div className="text-[11px] text-slate-500 font-mono truncate">
                Addr: {addr}
              </div>
              {item.txHash && (
                <div className="text-[11px] text-emerald-700 font-mono truncate">
                  Tx: {item.txHash}
                </div>
              )}
              {item.adminNotes && (
                <div className="text-[11px] text-slate-600">Note: {item.adminNotes}</div>
              )}

              {item.status === "PENDING" && canAct && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => openActionModal(item, "APPROVE")}
                    className="py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1 min-h-[40px]"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve
                  </button>
                  <button
                    onClick={() => openActionModal(item, "REJECT")}
                    className="py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-center gap-1 min-h-[40px]"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tablet & Desktop Table (>= md) */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Request ID &amp; Date</th>
                <th className="py-3 px-4">Player</th>
                <th className="py-3 px-4">Network &amp; Address</th>
                <th className="py-3 px-4 text-right">Amount (ZC)</th>
                <th className="py-3 px-4">TxHash / Notes</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((item) => {
                const addr =
                  "depositAddress" in item ? item.depositAddress : item.targetAddress;
                const isHighRisk =
                  !isDeposit && item.amount >= store.platform.highRiskWithdrawalThreshold;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-slate-800">{item.id}</div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(item.createdAt).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{item.displayName}</div>
                      <div className="text-[11px] text-slate-500">
                        {item.uid} • {item.vipTier}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">
                        USDT {item.network}
                      </span>
                      <div className="font-mono text-[11px] text-slate-500 mt-1 max-w-[200px] truncate flex items-center gap-1">
                        <span className="truncate">{addr}</span>
                        <button
                          onClick={() => navigator.clipboard?.writeText(addr)}
                          title="Copy address"
                          className="text-slate-400 hover:text-slate-700 shrink-0"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="font-extrabold text-slate-900 tabular-nums">
                        ₹{item.amount.toLocaleString("en-IN")}
                      </div>
                      {isHighRisk && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700">
                          <ShieldAlert className="w-3 h-3" /> High Risk
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-[220px]">
                      {item.txHash && (
                        <div className="font-mono text-[11px] text-emerald-700 truncate">
                          {item.txHash}
                        </div>
                      )}
                      <div className="text-[11px] text-slate-500 truncate">
                        {item.adminNotes || "—"}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${reqStatusBadge(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {item.status === "PENDING" ? (
                        canAct ? (
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => openActionModal(item, "APPROVE")}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                            >
                              {isDeposit ? "Approve & Credit" : "Approve Payout"}
                            </button>
                            <button
                              onClick={() => openActionModal(item, "REJECT")}
                              className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-[11px] font-bold"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">Read-only</span>
                        )
                      ) : (
                        <span className="text-[11px] text-slate-400">Processed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-500">
            No {isDeposit ? "deposit" : "withdrawal"} records match the selected filters.
          </div>
        )}
      </div>

      {/* Approve / Reject Modal */}
      {actionModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {actionModal.action === "APPROVE"
                  ? isDeposit
                    ? "Approve & Credit Deposit"
                    : "Approve Sandbox Payout"
                  : `Reject ${isDeposit ? "Deposit" : "Withdrawal"}`}
              </h3>
              <button
                onClick={() => setActionModal(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-900">
                {actionModal.item.displayName} ({actionModal.item.uid})
              </div>
              <div className="text-slate-600 tabular-nums">
                {actionModal.item.network} • Amount:{" "}
                <span className="font-extrabold text-slate-900">
                  ₹{actionModal.item.amount.toLocaleString("en-IN")}
                </span>
              </div>
              {(() => {
                const usr = store.users.find(
                  (u) => u.id === actionModal.item.userId || u.uid === actionModal.item.uid
                );
                if (!usr) return null;
                const insufficient =
                  !isDeposit &&
                  actionModal.action === "APPROVE" &&
                  usr.balance < actionModal.item.amount;
                return (
                  <div className={insufficient ? "text-rose-600 font-bold" : "text-slate-500"}>
                    Current Wallet Balance: ₹{usr.balance.toLocaleString("en-IN")}
                    {insufficient ? " (Insufficient for payout!)" : ""}
                  </div>
                );
              })()}
            </div>

            <div className="space-y-3 text-xs">
              {actionModal.action === "APPROVE" && (
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Sandbox TxHash
                  </label>
                  <input
                    type="text"
                    value={txHashInput}
                    onChange={(e) => setTxHashInput(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                  />
                </div>
              )}
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Admin Audit Note
                </label>
                <textarea
                  rows={2}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setActionModal(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (actionModal.action === "APPROVE") {
                      onApprove(actionModal.item.id, txHashInput, notesInput);
                    } else {
                      onReject(actionModal.item.id, notesInput);
                    }
                    setActionModal(null);
                  }}
                  className={`flex-1 py-2.5 rounded-xl text-white font-bold ${
                    actionModal.action === "APPROVE" ? "bg-emerald-600" : "bg-rose-600"
                  }`}
                >
                  Confirm {actionModal.action === "APPROVE" ? "Approval" : "Rejection"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Simulate Request Modal */}
      {showSimModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Simulate {isDeposit ? "Deposit" : "Withdrawal"} Request
              </h3>
              <button
                onClick={() => setShowSimModal(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Select Player</label>
                <select
                  value={effectiveSimUserId}
                  onChange={(e) => setSimUserId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                >
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName} ({p.uid}) - ₹{p.balance.toLocaleString("en-IN")}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Network</label>
                  <select
                    value={simNetwork}
                    onChange={(e) => setSimNetwork(e.target.value as UsdtNetwork)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                  >
                    <option value="TRC20">TRC20</option>
                    <option value="BEP20">BEP20</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Amount (ZC)</label>
                  <input
                    type="number"
                    min="100"
                    value={simAmount}
                    onChange={(e) => setSimAmount(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>
              </div>
              {!isDeposit && (
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Target Wallet Address
                  </label>
                  <input
                    type="text"
                    value={simAddress}
                    onChange={(e) => setSimAddress(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                  />
                </div>
              )}
              {simError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
                  {simError}
                </div>
              )}
              <button
                onClick={() => {
                  setSimError("");
                  if (!effectiveSimUserId) {
                    setSimError("No player available in scope.");
                    return;
                  }
                  const amt = Number(simAmount);
                  if (!Number.isFinite(amt) || amt <= 0) {
                    setSimError("Enter a valid positive amount.");
                    return;
                  }
                  if (!isDeposit) {
                    const p = players.find((u) => u.id === effectiveSimUserId);
                    if (p && p.balance - p.locked < amt) {
                      setSimError(`Player only has ₹${(p.balance - p.locked).toLocaleString("en-IN")} available.`);
                      return;
                    }
                    if (!simAddress.trim() || simAddress.trim().length < 6) {
                      setSimError("Enter a valid target wallet address.");
                      return;
                    }
                  }
                  onCreateSimulated({
                    userId: effectiveSimUserId,
                    network: simNetwork,
                    amount: amt,
                    targetAddress: simAddress.trim(),
                  });
                  setShowSimModal(false);
                }}
                className="w-full py-3 rounded-xl daman-gradient text-white font-bold text-sm"
              >
                Add to Pending Queue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
