"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, HelpCircle, ScrollText, X } from "lucide-react";
import { getSessionUser, loadZayranStore, saveZayranStore } from "@/lib/zayran-store";

const WHEEL_PRIZES = [
  { label: "₹500", amount: 500, color: "#ff5f52" },
  { label: "₹10", amount: 10, color: "#ffd580" },
  { label: "₹100", amount: 100, color: "#ff8c42" },
  { label: "₹5", amount: 5, color: "#fff0c2" },
  { label: "₹50", amount: 50, color: "#ff5f52" },
  { label: "₹20", amount: 20, color: "#ffd580" },
  { label: "₹200", amount: 200, color: "#ff8c42" },
  { label: "₹1", amount: 1, color: "#fff0c2" },
];

export function TurntableView() {
  const router = useRouter();
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [amountEarned, setAmountEarned] = useState(0);
  const [spinsLeft, setSpinsLeft] = useState(3);
  const [winNotice, setWinNotice] = useState("");
  const [showRules, setShowRules] = useState(false);
  const [countdownText, setCountdownText] = useState("23:59:59");
  const recordRef = useRef<HTMLDivElement | null>(null);
  const [records, setRecords] = useState<{ user: string; prize: string; time: string }[]>([
    { user: "Mem***412", prize: "Cash everyday • ₹500.00", time: "2m ago" },
    { user: "Mem***908", prize: "Choose your reward • ₹50.00", time: "6m ago" },
    { user: "Mem***217", prize: "Cash everyday • ₹100.00", time: "11m ago" },
  ]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
      const s = String(diff % 60).padStart(2, "0");
      setCountdownText(`${h}:${m}:${s}`);
    };
    updateClock();
    const t = setInterval(updateClock, 1000);
    return () => clearInterval(t);
  }, []);

  const remaining = Math.max(0, 500 - amountEarned);

  const handleSpin = () => {
    if (spinning || spinsLeft <= 0) return;
    setSpinning(true);
    setWinNotice("");

    const idx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const prize = WHEEL_PRIZES[idx];
    const targetAngle = 360 * 5 + (360 - idx * 45 - 22.5);
    setRotation((r) => r + targetAngle);

    setTimeout(() => {
      setSpinning(false);
      setSpinsLeft((s) => s - 1);
      setAmountEarned((a) => Number((a + prize.amount).toFixed(2)));
      setWinNotice(`Congratulations! You got ${prize.label}!`);
      setRecords((prev) => [
        { user: "You", prize: `Won ${prize.label}.00`, time: "just now" },
        ...prev.slice(0, 5),
      ]);

      try {
        const user = getSessionUser();
        if (user) {
          const store = loadZayranStore();
          saveZayranStore({
            ...store,
            users: store.users.map((u) =>
              u.id === user.id ? { ...u, balance: Number((u.balance + prize.amount).toFixed(2)) } : u
            ),
          });
        }
      } catch {
        // ignore
      }
    }, 3200);
  };

  return (
    <div
      className="min-h-screen text-white pb-10 relative overflow-hidden"
      style={{
        backgroundColor: "#bf222c",
        backgroundImage: "url(/daman/ui/turntable-bg.png)",
        backgroundSize: "100% auto",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "top center",
      }}
    >
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 h-[47px] bg-[#e14641] px-3 flex items-center justify-between text-white">
        <button
          type="button"
          onClick={() => router.back()}
          className="w-8 h-8 flex items-center justify-center rounded-full active:bg-white/15"
          aria-label="Back"
        >
          <ChevronLeft className="w-[22px] h-[22px] stroke-[2.2]" />
        </button>
        <h1 className="text-[17px] font-bold">Invite Wheel</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRules(true)}
            className="w-7 h-7 flex items-center justify-center"
            aria-label="Rules"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => recordRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="w-7 h-7 flex items-center justify-center active:scale-95 transition"
            aria-label="Records"
          >
            <ScrollText className="w-5 h-5 opacity-90" />
          </button>
        </div>
      </header>

      <div className="px-4 pt-4 text-center space-y-3">
        <div className="text-[13px] font-medium text-white/95 tabular-nums">
          My Amount ({countdownText})
        </div>
        <div
          className="text-[42px] font-black leading-none tabular-nums"
          style={{
            background: "linear-gradient(180deg, #fffa7b 22%, #fffb5e 45%, #ffe770 60%, #ffb06a 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          ₹{amountEarned.toFixed(2)}
        </div>

        <button
          type="button"
          onClick={() => setWinNotice(`Keep spinning! ₹${remaining.toFixed(2)} left to cash out.`)}
          className="w-[148px] h-[40px] rounded-full bg-[#fd8b01] text-white text-[14.5px] font-extrabold shadow-[0_4px_12px_rgba(0,0,0,0.28)] active:scale-95 transition"
        >
          CASH OUT
        </button>

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="h-[10px] w-full rounded-full bg-black/30 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ffec85] to-[#fd8b01] transition-all duration-500"
              style={{ width: `${Math.min(100, (amountEarned / 500) * 100)}%` }}
            />
          </div>
          <div className="text-[12.5px] font-semibold">
            Only <span className="text-[#fffa7b]">₹{remaining.toFixed(2)}</span> left to get prize{" "}
            <span className="text-[#fffa7b]">₹500.00</span>
          </div>
        </div>

        {/* Spinning Wheel */}
        <div className="relative mx-auto w-[278px] h-[278px] mt-4 flex items-center justify-center">
          {/* Outer red rim */}
          <div className="w-full h-full rounded-full bg-[#e94135] p-3 shadow-[0_8px_24px_rgba(0,0,0,0.38)] border-4 border-[#ffd580]">
            <div
              className="w-full h-full rounded-full overflow-hidden relative transition-transform ease-[cubic-bezier(0.17,0.67,0.12,0.99)]"
              style={{
                transform: `rotate(${rotation}deg)`,
                transitionDuration: spinning ? "3.1s" : "0s",
                background:
                  "conic-gradient(#ff5f52 0 45deg, #ffd580 45deg 90deg, #ff8c42 90deg 135deg, #fff0c2 135deg 180deg, #ff5f52 180deg 225deg, #ffd580 225deg 270deg, #ff8c42 270deg 315deg, #fff0c2 315deg 360deg)",
              }}
            >
              {WHEEL_PRIZES.map((p, idx) => {
                const angle = idx * 45 + 22.5 - 90;
                const flip = angle > 90 && angle < 270;
                return (
                  <div
                    key={idx}
                    className="absolute left-1/2 top-1/2 text-[12px] font-black text-[#6b140d] whitespace-nowrap"
                    style={{
                      transform: `translate(-50%, -50%) rotate(${angle}deg) translateX(78px) rotate(${flip ? 180 : 0}deg)`,
                    }}
                  >
                    {p.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center pointer + GO button */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-[#fffa7b] drop-shadow" />
          <button
            type="button"
            disabled={spinning || spinsLeft <= 0}
            onClick={handleSpin}
            className="absolute w-[74px] h-[74px] rounded-full bg-[#e94135] border-4 border-[#ffd580] text-[#fffa7b] text-[22px] font-black shadow-xl active:scale-95 transition disabled:opacity-65"
          >
            GO
          </button>
        </div>

        <img
          src="/daman/ui/turn-bottom.png"
          alt=""
          className="w-[244px] h-auto mx-auto -mt-8 pointer-events-none"
        />

        {winNotice && (
          <div className="bg-black/30 rounded-full px-4 py-1.5 text-[13px] font-bold text-[#fffa7b] inline-block">
            {winNotice}
          </div>
        )}

        <button
          type="button"
          onClick={() => setSpinsLeft((s) => s + 1)}
          className="w-full h-[44px] rounded-full bg-[#fd8b01] text-white text-[14.5px] font-extrabold shadow-lg active:scale-[0.985] transition"
        >
          INVITE FRIENDS TO GET SPIN ({spinsLeft} left)
        </button>

        {/* Record List */}
        <div ref={recordRef} className="bg-white/15 backdrop-blur-sm rounded-[14px] p-3.5 text-left space-y-2 mt-4">
          <div className="text-[14px] font-bold text-[#fffa7b]">Record</div>
          <div className="space-y-1.5">
            {records.map((r, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-[12px] py-1.5 border-b border-white/15 last:border-b-0"
              >
                <span className="font-semibold">{r.user}</span>
                <span className="text-[#fffa7b] font-medium">{r.prize}</span>
                <span className="text-white/75 text-[11px]">{r.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rules Modal */}
      {showRules && (
        <div
          className="fixed inset-0 z-[500] bg-black/60 flex items-center justify-center p-5"
          onClick={() => setShowRules(false)}
        >
          <div
            className="w-full max-w-[330px] bg-white rounded-[14px] overflow-hidden shadow-2xl text-[#1e2637]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[46px] daman-gradient px-4 flex items-center justify-between text-white">
              <span className="text-[15.5px] font-bold">Invite Wheel Rules</span>
              <button type="button" onClick={() => setShowRules(false)} aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 text-[13px] text-[#768096] space-y-2 leading-relaxed">
              <p>1. Every spin adds instant bonus credits toward your ₹500 cash-out goal.</p>
              <p>2. Invite friends to unlock additional free spins every day.</p>
              <p>3. Demo credits won are synced with your active wallet balance.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
