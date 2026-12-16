"use client";

import React, { useState } from "react";
import { ScrollText, Headphones, Send, CheckCircle2, Search } from "lucide-react";
import { ZayranStoreState } from "@/lib/zayran-store";

interface AdminLogsSupportSectionProps {
  store: ZayranStoreState;
  onReplyTicket: (ticketId: string, reply: string) => void;
  onBroadcast: (title: string, message: string) => void;
}

export function AdminLogsSupportSection({
  store,
  onReplyTicket,
  onBroadcast,
}: AdminLogsSupportSectionProps) {
  const [subTab, setSubTab] = useState<"logs" | "support" | "broadcast">("logs");
  const [logSearch, setLogSearch] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [bTitle, setBTitle] = useState("ZayranClub Weekend Jackpot Live");
  const [bMsg, setBMsg] = useState("Play Win Go & Royal Ascent to qualify for Super Jackpot tiers.");

  const filteredLogs = store.auditLogs.filter((l) => {
    const q = logSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      l.action.toLowerCase().includes(q) ||
      l.details.toLowerCase().includes(q) ||
      l.adminName.toLowerCase().includes(q) ||
      l.targetId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs flex flex-wrap gap-2">
        <button
          onClick={() => setSubTab("logs")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[40px] ${
            subTab === "logs" ? "daman-gradient text-white" : "bg-slate-100 text-slate-600"
          }`}
        >
          <ScrollText className="w-4 h-4" /> Audit Logs ({store.auditLogs.length})
        </button>
        <button
          onClick={() => setSubTab("support")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[40px] ${
            subTab === "support" ? "daman-gradient text-white" : "bg-slate-100 text-slate-600"
          }`}
        >
          <Headphones className="w-4 h-4" /> Support Tickets ({store.tickets.length})
        </button>
        <button
          onClick={() => setSubTab("broadcast")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[40px] ${
            subTab === "broadcast" ? "daman-gradient text-white" : "bg-slate-100 text-slate-600"
          }`}
        >
          <Send className="w-4 h-4" /> Broadcast Alert
        </button>
      </div>

      {subTab === "logs" && (
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Filter audit logs..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
          </div>

          <div className="space-y-2">
            {filteredLogs.map((l) => (
              <div
                key={l.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-bold">
                      {l.action}
                    </span>
                    <span className="font-semibold text-slate-700">Target: {l.targetId}</span>
                  </div>
                  <div className="text-slate-600">{l.details}</div>
                </div>
                <div className="text-[11px] text-slate-400 sm:text-right shrink-0">
                  <div className="font-semibold text-slate-600">
                    {l.adminName} ({l.adminRole})
                  </div>
                  <div>{new Date(l.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "support" && (
        <div className="space-y-3">
          {store.tickets.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-sm text-slate-900">{t.subject}</div>
                  <div className="text-[11px] text-slate-500">
                    {t.displayName} ({t.uid}) • {new Date(t.createdAt).toLocaleString()}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    t.status === "RESOLVED"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {t.status}
                </span>
              </div>
              <p className="text-slate-600 bg-slate-50 p-3 rounded-xl">{t.message}</p>
              {t.reply ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Admin Reply:</span> {t.reply}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={replyDrafts[t.id] || ""}
                    onChange={(e) => setReplyDrafts({ ...replyDrafts, [t.id]: e.target.value })}
                    placeholder="Write support response..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  />
                  <button
                    onClick={() => {
                      const msg = (replyDrafts[t.id] || "").trim();
                      if (msg) onReplyTicket(t.id, msg);
                    }}
                    className="px-4 py-2 rounded-xl daman-gradient text-white font-bold"
                  >
                    Reply &amp; Resolve
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === "broadcast" && (
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/80 shadow-xs space-y-4 max-w-2xl text-xs">
          <div>
            <h4 className="text-base font-bold text-slate-900">Broadcast Notification</h4>
            <p className="text-slate-500">
              Updates the live platform announcement bar and records an audit entry
            </p>
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Notification Title</label>
            <input
              type="text"
              value={bTitle}
              onChange={(e) => setBTitle(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Message</label>
            <textarea
              rows={3}
              value={bMsg}
              onChange={(e) => setBMsg(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
            />
          </div>
          <button
            onClick={() => {
              if (bTitle.trim() && bMsg.trim()) {
                onBroadcast(bTitle.trim(), bMsg.trim());
              }
            }}
            className="px-5 py-2.5 rounded-xl daman-gradient text-white font-bold flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" /> Send Broadcast to All Players
          </button>
        </div>
      )}
    </div>
  );
}
