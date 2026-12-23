"use client";

import React, { useEffect, useState } from "react";

interface WinnerEntry {
  id: number;
  user: string;
  avatar: string;
  thumb: string;
  amount: string;
}

const WINNER_POOL: Omit<WinnerEntry, "id">[] = [
  { user: "Mem***KIS", avatar: "/daman/avatars/1.png", thumb: "/daman/games/all/jili-109.png", amount: "₹128.00" },
  { user: "Mem***QVM", avatar: "/daman/avatars/2.png", thumb: "/daman/games/all/jili-51.png", amount: "₹505.00" },
  { user: "Mem***UTT", avatar: "/daman/avatars/4.png", thumb: "/daman/games/all/jili-223.png", amount: "₹720.00" },
  { user: "Mem***FPJ", avatar: "/daman/avatars/8.png", thumb: "/daman/games/all/jili-49.png", amount: "₹172.00" },
  { user: "Mem***FTH", avatar: "/daman/avatars/10.png", thumb: "/daman/games/rec-wingo.png", amount: "₹1,840.00" },
  { user: "Mem***BKA", avatar: "/daman/avatars/13.png", thumb: "/daman/games/rec-aviator1.jpeg", amount: "₹5,420.00" },
  { user: "Mem***QZR", avatar: "/daman/avatars/15.png", thumb: "/daman/games/rec-121.png", amount: "₹960.50" },
  { user: "Mem***MNL", avatar: "/daman/avatars/17.png", thumb: "/daman/games/lot-k3.png", amount: "₹2,350.00" },
  { user: "Mem***VKP", avatar: "/daman/avatars/18.png", thumb: "/daman/games/casino-4.png", amount: "₹4,110.00" },
  { user: "Mem***RSL", avatar: "/daman/avatars/19.png", thumb: "/daman/games/all/jili-300.png", amount: "₹200.00" },
  { user: "Mem***NDX", avatar: "/daman/avatars/1.png", thumb: "/daman/games/all/jili-134.png", amount: "₹1,450.00" },
  { user: "Mem***GLP", avatar: "/daman/avatars/4.png", thumb: "/daman/games/all/jili-77.png", amount: "₹880.00" },
];

const ROW_HEIGHT = 64;
const ROW_GAP = 8;
const STEP_PX = ROW_HEIGHT + ROW_GAP;
const VISIBLE_ROWS = 5;

export function WinningInfoFeed() {
  const [rows, setRows] = useState<WinnerEntry[]>(() =>
    WINNER_POOL.slice(0, VISIBLE_ROWS + 1).map((item, idx) => ({ ...item, id: idx }))
  );
  const [shiftY, setShiftY] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    let nextIdx = VISIBLE_ROWS + 1;
    let nextId = VISIBLE_ROWS + 1;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const timer = setInterval(() => {
      // Smoothly slide list down by one row so new top row enters cleanly
      const incoming = {
        ...WINNER_POOL[nextIdx % WINNER_POOL.length],
        id: nextId++,
      };
      nextIdx++;

      // Pre-insert incoming row above the fold
      setAnimating(false);
      setRows((prev) => [incoming, ...prev.slice(0, VISIBLE_ROWS)]);
      setShiftY(-STEP_PX);

      // Next frame: animate back to 0 so it glides smoothly downward
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setAnimating(true);
          setShiftY(0);
        });
      });

      timeoutId = setTimeout(() => {
        setAnimating(false);
      }, 650);
    }, 2400);

    return () => {
      clearInterval(timer);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  const containerHeight = VISIBLE_ROWS * ROW_HEIGHT + (VISIBLE_ROWS - 1) * ROW_GAP;

  return (
    <div
      className="relative overflow-hidden"
      style={{ height: `${containerHeight}px` }}
    >
      <div
        className="flex flex-col"
        style={{
          gap: `${ROW_GAP}px`,
          transform: `translateY(${shiftY}px)`,
          transition: animating ? "transform 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)" : "none",
        }}
      >
        {rows.map((item) => (
          <div
            key={item.id}
            className="h-[64px] shrink-0 bg-white rounded-[8px] px-2.5 flex items-center justify-between gap-2 shadow-[0_1px_5px_rgba(30,38,55,0.04)]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={item.avatar}
                alt=""
                className="w-[42px] h-[42px] rounded-full object-cover shrink-0 border border-[#f2f3f8]"
              />
              <span className="text-[13px] font-medium text-[#1e2637] truncate">
                {item.user}
              </span>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <img
                src={item.thumb}
                alt=""
                className="w-[64px] h-[44px] rounded-[8px] object-cover bg-[#f7f8ff]"
              />
              <div className="text-right min-w-[96px]">
                <div className="text-[13px] font-bold text-[#1e2637] tabular-nums">
                  Receive {item.amount}
                </div>
                <div className="text-[10.5px] text-[#768096]">Winning amount</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
