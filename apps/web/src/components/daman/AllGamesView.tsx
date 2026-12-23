"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import {
  ALL_GAMES_CATALOG,
  DAMAN_CATEGORIES,
  DamanCategoryId,
} from "@/lib/daman-games";

function normalizeType(raw: string | null): DamanCategoryId {
  const v = (raw || "popular").toLowerCase();
  if (DAMAN_CATEGORIES.some((c) => c.id === v)) {
    return v as DamanCategoryId;
  }
  return "popular";
}

export function AllGamesView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialType = normalizeType(searchParams.get("type"));
  const [activeType, setActiveType] = useState<DamanCategoryId>(initialType);
  const tabStripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveType(normalizeType(searchParams.get("type")));
  }, [searchParams]);

  useEffect(() => {
    if (!tabStripRef.current) return;
    const btn = tabStripRef.current.querySelector<HTMLButtonElement>(
      `[data-tab="${activeType}"]`
    );
    if (btn) {
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [activeType]);

  const handleSelect = (id: DamanCategoryId) => {
    setActiveType(id);
    router.replace(`/home/AllGames?type=${id}`, { scroll: false });
  };

  const activeMeta = DAMAN_CATEGORIES.find((c) => c.id === activeType) || DAMAN_CATEGORIES[0];
  const games = ALL_GAMES_CATALOG[activeType] || ALL_GAMES_CATALOG.popular;

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] pb-10">
      {/* White Top Header matching reference AllGames */}
      <header className="sticky top-0 z-[120] h-[49px] bg-white px-3 flex items-center justify-between shadow-[0_1px_0_rgba(0,0,0,0.04)]">
        <button
          type="button"
          onClick={() => router.back()}
          className="w-8 h-8 flex items-center justify-center rounded-full active:bg-[#f2f3f7] text-[#1e2637]"
          aria-label="Back"
        >
          <ChevronLeft className="w-[22px] h-[22px] stroke-[2.2]" />
        </button>
        <h1 className="text-[17px] font-medium text-[#1e2637]">All</h1>
        <div className="w-8" />
      </header>

      {/* Sticky Horizontal Category Tab Strip */}
      <div className="sticky top-[49px] z-[110] bg-[#f7f8ff] px-2.5 pt-2.5 pb-2 shadow-[0_2px_8px_rgba(30,38,55,0.04)]">
        <div
          ref={tabStripRef}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          {DAMAN_CATEGORIES.map((cat) => {
            const active = activeType === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                data-tab={cat.id}
                onClick={() => handleSelect(cat.id)}
                className={`shrink-0 w-[92px] h-[54px] rounded-[7px] flex flex-col items-center justify-center gap-0.5 transition ${
                  active
                    ? "daman-gradient text-white shadow-[0_3px_10px_rgba(249,89,89,0.28)]"
                    : "bg-white text-[#768096] border border-[#edf0f7]"
                }`}
              >
                <img src={cat.img} alt="" className="h-[26px] w-auto object-contain" />
                <span className="text-[11.5px] font-medium leading-none">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Heading & Game Cards Grid */}
      <div className="px-3 pt-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-[4.5px] h-[18px] rounded-full bg-[#f95959]" />
            <h2 className="text-[16.5px] font-bold text-[#1e2637]">{activeMeta.label}</h2>
          </div>
          <span className="text-[12px] text-[#768096]">
            {games.length} games
          </span>
        </div>

        <div className="grid grid-cols-3 gap-x-2 gap-y-3">
          {games.map((g) =>
            activeType === "lottery" ? (
              <Link
                key={g.id}
                href={g.href}
                className="relative h-[132px] rounded-[10px] overflow-hidden shadow-sm flex flex-col items-center justify-between pt-2.5 pb-2 px-1"
                style={{
                  backgroundImage: "url(/daman/games/lottery-bg.png)",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <span className="text-[13.5px] font-bold text-white drop-shadow leading-tight text-center">
                  {g.name}
                </span>
                <img
                  src={g.img}
                  alt={g.name}
                  className="w-[78px] h-[78px] object-contain drop-shadow"
                  loading="lazy"
                />
              </Link>
            ) : (
              <Link key={g.id} href={g.href} className="block group">
                <div className="relative h-[152px] rounded-[10px] overflow-hidden daman-gradient-v shadow-sm">
                  <img
                    src={g.img}
                    alt={g.name}
                    className="w-full h-full object-cover group-active:scale-105 transition"
                    loading="lazy"
                  />
                  {g.badge && (
                    <span className="absolute bottom-1.5 inset-x-0 text-center text-[11.5px] font-bold text-white drop-shadow">
                      {g.badge}
                    </span>
                  )}
                </div>
                {typeof g.rtp === "number" && (
                  <div className="mt-1 h-[19px] rounded-[5px] bg-[#e6e6e6] relative overflow-hidden flex items-center justify-between px-1.5 text-[10.5px] font-medium">
                    <div
                      className="absolute inset-y-0 left-0 bg-[#f95959] rounded-[5px]"
                      style={{ width: `${Math.min(100, g.rtp)}%` }}
                    />
                    <span className="relative z-10 text-white">RTP</span>
                    <span className="relative z-10 text-white font-semibold tabular-nums">
                      {g.rtp}%
                    </span>
                  </div>
                )}
              </Link>
            )
          )}
        </div>
      </div>
    </div>
  );
}
