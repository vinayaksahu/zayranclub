"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BookOpen,
  ChevronRight,
  Download,
  Globe,
  Headphones,
  Info,
  Megaphone,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { LanguageModal } from "./LanguageModal";
import { loadZayranStore } from "@/lib/zayran-store";

const SLIDE_BANNERS = [
  { src: "/daman/banners/slide-0.png", alt: "Welcome Bonus", href: "/activity" },
  { src: "/daman/banners/slide-1.jpg", alt: "Daily Rewards", href: "/activity" },
  { src: "/daman/banners/slide-2.png", alt: "Win Go Streak", href: "/games/big-small" },
  { src: "/daman/banners/slide-3.jpg", alt: "VIP Privileges", href: "/activity" },
  { src: "/daman/banners/slide-4.png", alt: "Aviator Challenge", href: "/games/aviator" },
  { src: "/daman/banners/slide-5.png", alt: "First Deposit Bonus", href: "/wallet?tab=deposit" },
  { src: "/daman/banners/slide-6.png", alt: "Agent Promotion", href: "/promotion" },
  { src: "/daman/banners/slide-7.png", alt: "Invite Wheel", href: "/turntable" },
  { src: "/daman/banners/slide-8.png", alt: "Special Event", href: "/activity" },
];

type CategoryId =
  | "popular"
  | "lottery"
  | "casino"
  | "slots"
  | "sports"
  | "rummy"
  | "fishing"
  | "original";

const CATEGORIES: {
  id: CategoryId;
  label: string;
  img: string;
  bg: string;
  wide?: boolean;
  labelPos: "bottom" | "top";
}[] = [
  {
    id: "popular",
    label: "Popular",
    img: "/daman/categories/popular.png",
    bg: "/daman/categories/bg-popular.png",
    wide: true,
    labelPos: "bottom",
  },
  {
    id: "lottery",
    label: "Lottery",
    img: "/daman/categories/lottery.png",
    bg: "/daman/categories/bg-lottery.png",
    wide: true,
    labelPos: "bottom",
  },
  {
    id: "casino",
    label: "Casino",
    img: "/daman/categories/casino.png",
    bg: "/daman/categories/bg-casino.png",
    labelPos: "top",
  },
  {
    id: "slots",
    label: "Slots",
    img: "/daman/categories/slots.png",
    bg: "/daman/categories/bg-slots.png",
    labelPos: "top",
  },
  {
    id: "sports",
    label: "Sports",
    img: "/daman/categories/sports.png",
    bg: "/daman/categories/bg-sports.png",
    labelPos: "top",
  },
  {
    id: "rummy",
    label: "Rummy",
    img: "/daman/categories/rummy.png",
    bg: "/daman/categories/bg-rummy.png",
    labelPos: "bottom",
  },
  {
    id: "fishing",
    label: "Fishing",
    img: "/daman/categories/fishing.png",
    bg: "/daman/categories/bg-fishing.png",
    labelPos: "bottom",
  },
  {
    id: "original",
    label: "Original",
    img: "/daman/categories/original.png",
    bg: "/daman/categories/bg-original.png",
    labelPos: "bottom",
  },
];

const RECOMMENDED_GAMES = [
  { img: "/daman/games/rec-aviator1.jpeg", name: "Aviator", rtp: 97.49, href: "/games/aviator" },
  { img: "/daman/games/rec-aviator2.png", name: "Aviator Pro", rtp: 96.8, href: "/games/aviator" },
  { img: "/daman/games/rec-wingo.png", name: "Win Go", rtp: 97.6, href: "/games/big-small" },
  { img: "/daman/games/rec-124.png", name: "Vortex", rtp: 96.92, href: "/games/tower-rush" },
  { img: "/daman/games/rec-121.png", name: "Chicken Road", rtp: 97.66, href: "/games/chicken-road" },
  { img: "/daman/games/rec-jili51.png", name: "Money Coming", rtp: 96.48, href: "/games/lucky-jet" },
];

const LOTTERY_GAMES = [
  { img: "/daman/games/lot-wingo.png", name: "Win Go", href: "/games/big-small" },
  { img: "/daman/games/lot-motorace.png", name: "MotoRace", href: "/games/lucky-jet" },
  { img: "/daman/games/lot-k3.png", name: "K3", href: "/games/big-small?mode=3" },
  { img: "/daman/games/lot-5d.png", name: "5D", href: "/games/big-small?mode=5" },
  { img: "/daman/games/lot-trx.png", name: "Trx Win Go", href: "/games/big-small?mode=1" },
];

const ORIGINAL_GAMES = [
  { img: "/daman/games/rec-aviator1.jpeg", name: "Aviator", href: "/games/aviator" },
  { img: "/daman/games/rec-aviator2.png", name: "Aviator Classic", href: "/games/aviator" },
  { img: "/daman/games/orig-910.png", name: "Mines", href: "/games/mines" },
  { img: "/daman/games/rec-124.png", name: "Tower Rush", href: "/games/tower-rush" },
  { img: "/daman/games/rec-121.png", name: "Chicken Road", href: "/games/chicken-road" },
  { img: "/daman/games/orig-810.jpg", name: "Lucky Jet", href: "/games/lucky-jet" },
];

const SLOT_VENDORS = [
  { img: "/daman/games/slot-1.png", name: "JILI Slots", href: "/lobby" },
  { img: "/daman/games/slot-2.png", name: "PG Slots", href: "/lobby" },
  { img: "/daman/games/slot-3.png", name: "CQ9 Slots", href: "/lobby" },
  { img: "/daman/games/slot-4.png", name: "JDB Slots", href: "/lobby" },
  { img: "/daman/games/slot-5.png", name: "PP Slots", href: "/lobby" },
  { img: "/daman/games/slot-6.png", name: "MG Slots", href: "/lobby" },
];

const SPORT_VENDORS = [
  { img: "/daman/games/sport-1.png", name: "SABA Sports", href: "/lobby" },
  { img: "/daman/games/sport-2.png", name: "IM Sports", href: "/lobby" },
  { img: "/daman/games/sport-3.png", name: "CMD368", href: "/lobby" },
  { img: "/daman/games/sport-4.png", name: "Wicked Sports", href: "/lobby" },
  { img: "/daman/games/sport-5.png", name: "9Wickets", href: "/lobby" },
];

const CASINO_GAMES = [
  { img: "/daman/games/casino-1.png", name: "Crazy Time", href: "/lobby" },
  { img: "/daman/games/casino-2.png", name: "Lightning Roulette", href: "/lobby" },
  { img: "/daman/games/casino-3.png", name: "Roulette", href: "/lobby" },
  { img: "/daman/games/casino-4.png", name: "Andar Bahar", href: "/games/andar-bahar" },
  { img: "/daman/games/casino-5.png", name: "AG Live", href: "/lobby" },
  { img: "/daman/games/casino-6.png", name: "Bac Bo", href: "/lobby" },
];

const FISHING_GAMES = [
  { img: "/daman/games/fish-1.png", name: "Jackpot Fishing", href: "/lobby" },
  { img: "/daman/games/fish-2.png", name: "Happy Fishing", href: "/lobby" },
  { img: "/daman/games/fish-3.png", name: "Royal Fishing", href: "/lobby" },
  { img: "/daman/games/fish-4.png", name: "Dragon Fortune", href: "/lobby" },
  { img: "/daman/games/fish-5.png", name: "Mega Fishing", href: "/lobby" },
  { img: "/daman/games/fish-6.png", name: "Bombing Fishing", href: "/lobby" },
];

const RUMMY_VENDORS = [
  { img: "/daman/games/rummy-1.png", name: "Card Rummy", href: "/games/rummy" },
  { img: "/daman/games/rummy-2.png", name: "Teen Patti", href: "/games/rummy" },
  { img: "/daman/games/rummy-3.png", name: "Royal Rummy", href: "/games/rummy" },
];

const WINNING_INFO = [
  { user: "Mem***FTH", avatar: "/daman/avatars/1.png", thumb: "/daman/games/rec-wingo.png", amount: "₹1,840.00" },
  { user: "Mem***BKA", avatar: "/daman/avatars/2.png", thumb: "/daman/games/rec-aviator1.jpeg", amount: "₹5,420.00" },
  { user: "Mem***QZR", avatar: "/daman/avatars/4.png", thumb: "/daman/games/rec-121.png", amount: "₹960.50" },
  { user: "Mem***MNL", avatar: "/daman/avatars/8.png", thumb: "/daman/games/lot-k3.png", amount: "₹2,350.00" },
  { user: "Mem***VKP", avatar: "/daman/avatars/10.png", thumb: "/daman/games/casino-4.png", amount: "₹4,110.00" },
];

const TOP_EARNERS = [
  { rank: 1, name: "Mem***218", avatar: "/daman/avatars/13.png", amount: "₹41,28,940.00" },
  { rank: 2, name: "Mem***604", avatar: "/daman/avatars/15.png", amount: "₹28,76,420.00" },
  { rank: 3, name: "Mem***991", avatar: "/daman/avatars/17.png", amount: "₹19,44,180.00" },
  { rank: 4, name: "Mem***412", avatar: "/daman/avatars/18.png", amount: "₹14,22,700.00" },
  { rank: 5, name: "Mem***537", avatar: "/daman/avatars/19.png", amount: "₹11,05,310.00" },
  { rank: 6, name: "Mem***778", avatar: "/daman/avatars/1.png", amount: "₹9,84,650.00" },
  { rank: 7, name: "Mem***305", avatar: "/daman/avatars/2.png", amount: "₹8,12,490.00" },
  { rank: 8, name: "Mem***884", avatar: "/daman/avatars/4.png", amount: "₹6,95,210.00" },
  { rank: 9, name: "Mem***146", avatar: "/daman/avatars/8.png", amount: "₹5,44,820.00" },
  { rank: 10, name: "Mem***623", avatar: "/daman/avatars/10.png", amount: "₹4,88,090.00" },
];

const NOTICES = [
  "The website upgrade is complete. Before logging in, clear the browser cache. Add member betting rewards and VIP level rewards.",
  "Attention! To all ZayranClub members, only contact 24/7 Customer Service directly from the Account tab. Never share personal data outside the official app.",
  "Welcome to ZayranClub! Play Win Go, Aviator, Chicken Road, Lucky Jet, Slots, Sports & Rummy with instant demo settlements.",
];

export function HomeView() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [noticeIdx, setNoticeIdx] = useState(0);
  const [announcementText, setAnnouncementText] = useState(NOTICES[0]);
  const [showStickyTabs, setShowStickyTabs] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryId>("popular");
  const [showPwaPill, setShowPwaPill] = useState(true);
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [langOpen, setLangOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<null | "guide" | "about" | "support" | "download">(null);

  const categoryGridRef = useRef<HTMLDivElement | null>(null);
  const stickyTabStripRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const sectionRefs = useRef<Record<CategoryId, HTMLElement | null>>({
    popular: null,
    lottery: null,
    casino: null,
    slots: null,
    sports: null,
    rummy: null,
    fishing: null,
    original: null,
  });

  useEffect(() => {
    const syncAuth = () => {
      try {
        setIsLoggedIn(Boolean(localStorage.getItem("zayran_user")));
      } catch {
        setIsLoggedIn(false);
      }
    };
    syncAuth();
    try {
      const store = loadZayranStore();
      if (store.platform?.marqueeAnnouncement) {
        setAnnouncementText(store.platform.marqueeAnnouncement);
      }
    } catch {
      // ignore
    }
    window.addEventListener("zayran-auth-change", syncAuth);
    return () => window.removeEventListener("zayran-auth-change", syncAuth);
  }, []);

  // Auto-advance banner carousel
  useEffect(() => {
    const t = setInterval(() => {
      setSlideIdx((i) => (i + 1) % SLIDE_BANNERS.length);
    }, 3800);
    return () => clearInterval(t);
  }, []);

  // Rotate marquee message
  useEffect(() => {
    const t = setInterval(() => {
      setNoticeIdx((i) => (i + 1) % NOTICES.length);
    }, 10000);
    return () => clearInterval(t);
  }, []);

  // Toggle frozen top category tabs when scrolling past the 8 category cards
  useEffect(() => {
    const onScroll = () => {
      const el = categoryGridRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        // Show sticky tabs once the top row of cards scrolls past the header
        setShowStickyTabs(rect.top < -36);
      }

      // Highlight active section while scrolling
      const order: CategoryId[] = [
        "popular",
        "lottery",
        "original",
        "slots",
        "sports",
        "casino",
        "fishing",
        "rummy",
      ];
      let current: CategoryId = "popular";
      for (const id of order) {
        const sec = sectionRefs.current[id];
        if (sec && sec.getBoundingClientRect().top <= 120) {
          current = id;
        }
      }
      setActiveCategory(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Keep active tab scrolled into view inside the frozen horizontal strip
  useEffect(() => {
    if (!showStickyTabs || !stickyTabStripRef.current) return;
    const btn = stickyTabStripRef.current.querySelector<HTMLButtonElement>(
      `[data-tab="${activeCategory}"]`
    );
    if (btn) {
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [activeCategory, showStickyTabs]);

  const jumpToCategory = (id: CategoryId) => {
    setActiveCategory(id);
    const target = sectionRefs.current[id];
    if (target) {
      const y = target.getBoundingClientRect().top + window.scrollY - 78;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  const openAnnouncements = () => {
    window.dispatchEvent(new Event("zayran-open-announcements"));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartXRef.current;
    if (diff < -40) setSlideIdx((i) => (i + 1) % SLIDE_BANNERS.length);
    else if (diff > 40) setSlideIdx((i) => (i - 1 + SLIDE_BANNERS.length) % SLIDE_BANNERS.length);
    touchStartXRef.current = null;
  };

  const activeNotice = noticeIdx === 0 ? announcementText : NOTICES[noticeIdx];

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] relative">
      {/* Top White Header (matching Daman home) */}
      <header className="sticky top-0 z-[101] h-[49px] bg-white px-3 flex items-center justify-between shadow-[0_1px_0_rgba(0,0,0,0.03)]">
        <Link href="/" className="flex items-center">
          <BrandLogo variant="coral" size="md" />
        </Link>

        {!isLoggedIn ? (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="w-[75px] h-[27px] rounded-[5px] border border-[#f95959] text-[#f95959] text-[12px] font-medium flex items-center justify-center bg-transparent hover:bg-[#fff4f3] transition"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="w-[75px] h-[27px] rounded-[5px] daman-gradient text-white text-[12px] font-medium flex items-center justify-center shadow-[0_2px_6px_rgba(249,89,89,0.25)] transition"
            >
              Register
            </Link>
          </div>
        ) : (
          <button
            type="button"
            onClick={openAnnouncements}
            className="relative w-8 h-8 flex items-center justify-center text-[#f95959]"
            aria-label="Notifications"
          >
            <Bell className="w-[22px] h-[22px]" />
            <span className="absolute top-1 right-1 w-[7px] h-[7px] rounded-full bg-[#fb5b5b] animate-flicker-dot" />
          </button>
        )}
      </header>

      {/* Frozen Sticky Top Category Bar (appears on scroll past 8 category cards) */}
      {showStickyTabs && (
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[400px] z-[200] bg-[#f7f8ff] shadow-[0_3px_10px_rgba(30,38,55,0.08)] py-[7px] px-2">
          <div
            ref={stickyTabStripRef}
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-tab={cat.id}
                  onClick={() => jumpToCategory(cat.id)}
                  className={`shrink-0 w-[94px] h-[52px] rounded-[6px] flex flex-col items-center justify-center gap-0.5 transition ${
                    active
                      ? "daman-gradient text-white shadow-[0_2px_8px_rgba(249,89,89,0.28)]"
                      : "bg-white text-[#768096] border border-[#eef0f6]"
                  }`}
                >
                  <img
                    src={cat.img}
                    alt=""
                    className="h-[26px] w-auto object-contain"
                  />
                  <span className="text-[11.5px] font-medium leading-none">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <div className="px-[13px] pt-2.5 pb-6 space-y-3">
        {/* 1. Sliding Banner Carousel (9 downloaded banners) */}
        <section>
          <div
            className="relative w-full aspect-[1200/469] rounded-[11px] overflow-hidden shadow-[0_3px_12px_rgba(30,38,55,0.12)] bg-white"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className="flex h-full transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${slideIdx * 100}%)` }}
            >
              {SLIDE_BANNERS.map((banner, idx) => (
                <Link
                  key={banner.src}
                  href={banner.href}
                  className="w-full h-full shrink-0 block relative"
                >
                  <img
                    src={banner.src}
                    alt={banner.alt}
                    className="w-full h-full object-cover"
                    loading={idx === 0 ? "eager" : "lazy"}
                  />
                </Link>
              ))}
            </div>
          </div>

          {/* Pagination Dots */}
          <div className="flex items-center justify-center gap-2 pt-2">
            {SLIDE_BANNERS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSlideIdx(i)}
                className={`h-[4px] rounded-full transition-all ${
                  slideIdx === i ? "w-[12px] bg-[#f95959]" : "w-[4px] bg-[#a8aebc]"
                }`}
                aria-label={`Banner ${i + 1}`}
              />
            ))}
          </div>
        </section>

        {/* 2. Notification Marquee Pill Bar */}
        <section className="h-[39px] px-2.5 rounded-full bg-white shadow-[0_1px_6px_rgba(30,38,55,0.05)] flex items-center gap-2">
          <img
            src="/daman/ui/speaker.svg"
            alt=""
            className="w-[17px] h-[17px] shrink-0"
          />
          <div className="flex-1 min-w-0 overflow-hidden">
            <div className="animate-wingo-marquee text-[12px] text-[#303a4c] font-medium">
              <span className="pr-10">{activeNotice}</span>
              <span className="pr-10">{activeNotice}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={openAnnouncements}
            className="h-[26px] px-3 rounded-full daman-gradient text-white text-[12px] font-medium flex items-center gap-1 shrink-0 shadow-[0_2px_6px_rgba(249,89,89,0.22)]"
          >
            <img src="/daman/ui/hot.svg" alt="" className="w-[12px] h-[12px]" />
            <span>Detail</span>
          </button>
        </section>

        {/* 3. 8 Category Cards (2 wide top + 3 + 3 below with colorful bg + transparent PNGs) */}
        <section ref={categoryGridRef} className="space-y-2.5 pt-0.5">
          {/* Top Row: Popular & Lottery */}
          <div className="grid grid-cols-2 gap-2.5">
            {CATEGORIES.slice(0, 2).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => jumpToCategory(cat.id)}
                className="relative h-[74px] rounded-[11px] overflow-hidden shadow-[0_4px_12px_rgba(30,38,55,0.14)] active:scale-[0.98] transition text-left"
              >
                <img
                  src={cat.bg}
                  alt=""
                  className="absolute inset-0 w-full h-full object-fill scale-[1.18]"
                />
                <img
                  src={cat.img}
                  alt={cat.label}
                  className="absolute left-[4px] top-[2px] h-[70px] w-auto object-contain z-10 pointer-events-none"
                />
                <span className="absolute right-[12px] bottom-[15px] z-20 text-white text-[13.5px] font-bold drop-shadow-[0_1px_3px_rgba(0,0,0,0.3)] whitespace-nowrap">
                  {cat.label}
                </span>
              </button>
            ))}
          </div>

          {/* Middle & Bottom Rows: 3 + 3 */}
          <div className="grid grid-cols-3 gap-2.5">
            {CATEGORIES.slice(2).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => jumpToCategory(cat.id)}
                className="relative h-[74px] rounded-[11px] overflow-hidden shadow-[0_4px_12px_rgba(30,38,55,0.14)] active:scale-[0.98] transition text-left"
              >
                <img
                  src={cat.bg}
                  alt=""
                  className="absolute inset-0 w-full h-full object-fill scale-[1.22]"
                />
                <img
                  src={cat.img}
                  alt={cat.label}
                  className={`absolute left-[1px] z-10 object-contain pointer-events-none ${
                    cat.id === "sports"
                      ? "top-[6px] h-[64px] w-auto"
                      : cat.id === "original"
                      ? "top-[2px] h-[64px] w-auto"
                      : "top-[2px] h-[68px] w-auto"
                  }`}
                />
                <span
                  className={`absolute right-[9px] z-20 text-white text-[12px] font-bold drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)] whitespace-nowrap ${
                    cat.labelPos === "top" ? "top-[8px]" : "bottom-[8px]"
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 4. Platform recommendation (Popular) */}
        <section
          ref={(el) => {
            sectionRefs.current.popular = el;
          }}
          className="pt-2 space-y-2.5"
        >
          <SectionHeader icon="flame" title="Platform recommendation" count="6" href="/lobby" />
          <div className="grid grid-cols-3 gap-2">
            {RECOMMENDED_GAMES.map((g, idx) => (
              <Link key={`${g.name}-${idx}`} href={g.href} className="block group">
                <div className="h-[150px] rounded-[10px] overflow-hidden daman-gradient-v shadow-sm">
                  <img
                    src={g.img}
                    alt={g.name}
                    className="w-full h-full object-cover group-active:scale-105 transition"
                    loading="lazy"
                  />
                </div>
                <div className="mt-1 h-[19px] rounded-[5px] bg-[#e6e6e6] relative overflow-hidden flex items-center justify-between px-1.5 text-[10.5px] font-medium">
                  <div
                    className="absolute inset-y-0 left-0 bg-[#f95959] rounded-[5px]"
                    style={{ width: `${g.rtp}%` }}
                  />
                  <span className="relative z-10 text-white">RTP</span>
                  <span className="relative z-10 text-white font-semibold tabular-nums">
                    {g.rtp}%
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Lottery Section + Win Go Dragon Assistant */}
        <section
          ref={(el) => {
            sectionRefs.current.lottery = el;
          }}
          className="pt-3 space-y-2.5"
        >
          <SectionHeader title="Lottery" count="5" href="/games/big-small" />
          <div className="grid grid-cols-3 gap-2">
            {LOTTERY_GAMES.map((g) => (
              <Link
                key={g.name}
                href={g.href}
                className="relative h-[126px] rounded-[10px] overflow-hidden shadow-sm flex flex-col items-center justify-between pt-2.5 pb-2 px-1"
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
                  className="w-[74px] h-[74px] object-contain drop-shadow"
                  loading="lazy"
                />
              </Link>
            ))}
          </div>

          {/* Win Go Dragon assistant banner */}
          <div
            className="rounded-[12px] p-3 flex items-center gap-2.5 text-white shadow-md overflow-hidden"
            style={{
              backgroundImage: "url(/daman/ui/dragon-bg.png)",
              backgroundSize: "100% 100%",
              backgroundPosition: "center",
            }}
          >
            <img
              src="/daman/ui/dragon-img.png"
              alt="Dragon Assistant"
              className="w-[82px] h-[70px] object-contain shrink-0"
              loading="lazy"
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="text-[15px] font-bold leading-tight drop-shadow">
                Win Go Dragon assistant
              </div>
              <div className="inline-block px-2 py-0.5 rounded-full bg-[#f95959] text-[10px] font-medium leading-tight">
                Five draws in a row with the same result
              </div>
              <div>
                <Link
                  href="/games/big-small"
                  className="inline-flex items-center justify-center w-[98px] h-[25px] rounded-full text-[12.5px] font-bold text-white shadow"
                  style={{
                    background: "linear-gradient(180deg, #ffbd40 0%, #ff7f3d 100%)",
                  }}
                >
                  Enter
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Original Section */}
        <section
          ref={(el) => {
            sectionRefs.current.original = el;
          }}
          className="pt-3 space-y-2.5"
        >
          <SectionHeader title="Original" count="114" href="/lobby" />
          <div className="grid grid-cols-3 gap-2">
            {ORIGINAL_GAMES.map((g, idx) => (
              <Link
                key={`${g.name}-${idx}`}
                href={g.href}
                className="h-[150px] rounded-[10px] overflow-hidden daman-gradient-v shadow-sm block"
              >
                <img
                  src={g.img}
                  alt={g.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Slots Section */}
        <section
          ref={(el) => {
            sectionRefs.current.slots = el;
          }}
          className="pt-3 space-y-2.5"
        >
          <SectionHeader title="Slots" count="10" href="/lobby" />
          <div className="grid grid-cols-3 gap-2">
            {SLOT_VENDORS.map((g) => (
              <Link
                key={g.name}
                href={g.href}
                className="h-[144px] rounded-[10px] overflow-hidden daman-gradient-v shadow-sm block"
              >
                <img
                  src={g.img}
                  alt={g.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </Link>
            ))}
          </div>
        </section>

        {/* 8. Sports Section */}
        <section
          ref={(el) => {
            sectionRefs.current.sports = el;
          }}
          className="pt-3 space-y-2.5"
        >
          <SectionHeader title="Sports" count="5" href="/lobby" />
          <div className="grid grid-cols-3 gap-2">
            {SPORT_VENDORS.map((g) => (
              <Link
                key={g.name}
                href={g.href}
                className="relative h-[144px] rounded-[10px] overflow-hidden daman-gradient-v shadow-sm block"
              >
                <img
                  src={g.img}
                  alt={g.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <span className="absolute bottom-1.5 inset-x-0 text-center text-[11.5px] font-bold text-white drop-shadow">
                  Sports
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 9. Casino Section */}
        <section
          ref={(el) => {
            sectionRefs.current.casino = el;
          }}
          className="pt-3 space-y-2.5"
        >
          <SectionHeader title="Casino" count="6" href="/lobby" />
          <div className="grid grid-cols-3 gap-2">
            {CASINO_GAMES.map((g) => (
              <Link
                key={g.name}
                href={g.href}
                className="h-[144px] rounded-[10px] overflow-hidden daman-gradient-v shadow-sm block"
              >
                <img
                  src={g.img}
                  alt={g.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </Link>
            ))}
          </div>
        </section>

        {/* 10. Fishing Section */}
        <section
          ref={(el) => {
            sectionRefs.current.fishing = el;
          }}
          className="pt-3 space-y-2.5"
        >
          <SectionHeader title="Fishing" count="25" href="/lobby" />
          <div className="grid grid-cols-3 gap-2">
            {FISHING_GAMES.map((g) => (
              <Link
                key={g.name}
                href={g.href}
                className="h-[144px] rounded-[10px] overflow-hidden daman-gradient-v shadow-sm block"
              >
                <img
                  src={g.img}
                  alt={g.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </Link>
            ))}
          </div>
        </section>

        {/* 11. Rummy Section */}
        <section
          ref={(el) => {
            sectionRefs.current.rummy = el;
          }}
          className="pt-3 space-y-2.5"
        >
          <SectionHeader title="Rummy" count="3" href="/games/rummy" />
          <div className="grid grid-cols-3 gap-2">
            {RUMMY_VENDORS.map((g) => (
              <Link
                key={g.name}
                href={g.href}
                className="relative h-[144px] rounded-[10px] overflow-hidden daman-gradient-v shadow-sm block"
              >
                <img
                  src={g.img}
                  alt={g.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <span className="absolute bottom-1.5 inset-x-0 text-center text-[11.5px] font-bold text-white drop-shadow">
                  Rummy
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 12. Winning Information */}
        <section className="pt-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="w-[4.5px] h-[18px] rounded-full bg-[#f95959]" />
            <h2 className="text-[17px] font-bold text-[#1e2637]">Winning information</h2>
          </div>

          <div className="space-y-2">
            {WINNING_INFO.map((item, idx) => (
              <div
                key={idx}
                className="h-[64px] bg-white rounded-[8px] px-2.5 flex items-center justify-between gap-2 shadow-[0_1px_5px_rgba(30,38,55,0.04)]"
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
                    className="w-[62px] h-[42px] rounded-[8px] object-cover bg-[#f7f8ff]"
                  />
                  <div className="text-right min-w-[92px]">
                    <div className="text-[13px] font-bold text-[#1e2637] tabular-nums">
                      Receive {item.amount}
                    </div>
                    <div className="text-[10.5px] text-[#768096]">Winning amount</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 13. Today's earnings chart */}
        <section className="pt-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="w-[4.5px] h-[18px] rounded-full bg-[#f95959]" />
            <h2 className="text-[17px] font-bold text-[#1e2637]">Today&apos;s earnings chart</h2>
          </div>

          {/* Top 3 Podium */}
          <div className="relative pt-[68px] pb-2">
            <img
              src="/daman/rank/stage.png"
              alt=""
              className="w-full h-[126px] object-fill pointer-events-none select-none"
            />
            <div className="absolute inset-x-0 top-[6px] grid grid-cols-3 items-end px-2 text-center">
              {[TOP_EARNERS[1], TOP_EARNERS[0], TOP_EARNERS[2]].map((p, colIdx) => {
                const isFirst = colIdx === 1;
                const borderImg =
                  p.rank === 1
                    ? "/daman/rank/border1.png"
                    : p.rank === 2
                    ? "/daman/rank/border2.png"
                    : "/daman/rank/border3.png";
                const crownImg =
                  p.rank === 1
                    ? "/daman/rank/crown1.png"
                    : p.rank === 2
                    ? "/daman/rank/crown2.png"
                    : "/daman/rank/crown3.png";
                const placeImg =
                  p.rank === 1
                    ? "/daman/rank/place1.png"
                    : p.rank === 2
                    ? "/daman/rank/place2.png"
                    : "/daman/rank/place3.png";
                return (
                  <div
                    key={p.rank}
                    className={`flex flex-col items-center ${isFirst ? "-translate-y-4" : ""}`}
                  >
                    <div className="relative w-[68px] h-[68px] flex items-center justify-center">
                      <img
                        src={crownImg}
                        alt=""
                        className="absolute -top-[18px] left-1/2 -translate-x-1/2 w-[34px] h-[28px] object-contain z-20"
                      />
                      <img
                        src={p.avatar}
                        alt=""
                        className="w-[54px] h-[54px] rounded-full object-cover"
                      />
                      <img
                        src={borderImg}
                        alt=""
                        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                      />
                      <img
                        src={placeImg}
                        alt=""
                        className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-[50px] h-[18px] object-contain z-20"
                      />
                    </div>
                    <div className="text-[11px] font-semibold text-white mt-2 drop-shadow truncate max-w-[100px]">
                      {p.name}
                    </div>
                    <div className="mt-1 px-2 py-0.5 rounded-full bg-white/25 text-white text-[10.5px] font-bold tabular-nums">
                      {p.amount}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ranks 4 - 10 */}
          <div className="space-y-1.5">
            {TOP_EARNERS.slice(3).map((p) => (
              <div
                key={p.rank}
                className="h-[54px] bg-white rounded-[8px] px-3 flex items-center justify-between gap-2 shadow-[0_1px_4px_rgba(30,38,55,0.04)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-5 text-center text-[15px] font-semibold text-[#768096] tabular-nums">
                    {p.rank}
                  </span>
                  <img
                    src={p.avatar}
                    alt=""
                    className="w-[38px] h-[38px] rounded-full object-cover shrink-0"
                  />
                  <span className="text-[13px] font-medium text-[#1e2637] truncate">
                    {p.name}
                  </span>
                </div>
                <span className="w-[128px] h-[27px] rounded-full daman-gradient text-white text-[11.5px] font-bold flex items-center justify-center tabular-nums shrink-0">
                  {p.amount}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 14. Terms & Provider Badges Card */}
        <section className="pt-3">
          <div className="bg-white rounded-[12px] p-4 shadow-[0_1px_5px_rgba(30,38,55,0.04)] space-y-3">
            <div className="flex items-center justify-between">
              <BrandLogo variant="coral" size="md" />
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full border-2 border-[#f95959] text-[#f95959] text-[11px] font-extrabold flex items-center justify-center">
                  18+
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px] font-bold text-[#768096] text-center">
              {["CQ9", "MG", "JILI", "EVO", "JDB", "PG"].map((vendor) => (
                <div key={vendor} className="bg-[#f6f6f6] rounded-[6px] py-2">
                  {vendor}
                </div>
              ))}
            </div>

            <ul className="space-y-1.5 text-[11px] text-[#768096] leading-relaxed list-disc pl-4">
              <li>
                The platform advocates fairness, justice, and openness. We mainly operate fair
                prediction games, arcade rooms, and virtual-credit experiences.
              </li>
              <li>
                Please confirm you are 18+ before playing. Play responsibly and contact 24/7
                Customer Service anytime from your Account tab.
              </li>
            </ul>
          </div>
        </section>

        {/* 15. Footer Setting Panel */}
        <section className="bg-white rounded-[12px] divide-y divide-[#f0f2f7] shadow-[0_1px_5px_rgba(30,38,55,0.04)] overflow-hidden">
          {[
            { icon: Globe, label: "Language", right: lang === "en" ? "English" : "Hindi", onClick: () => setLangOpen(true) },
            { icon: Megaphone, label: "Announcement", onClick: openAnnouncements },
            { icon: Headphones, label: "24/7 Customer service", onClick: () => setInfoModal("support") },
            { icon: BookOpen, label: "Beginner's Guide", onClick: () => setInfoModal("guide") },
            { icon: Info, label: "About us", onClick: () => setInfoModal("about") },
            { icon: Download, label: "Download APP", onClick: () => setInfoModal("download") },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.label}
                type="button"
                onClick={row.onClick}
                className="w-full px-3.5 py-3 flex items-center justify-between text-[14px] text-[#1e2637] hover:bg-[#fafbff] transition"
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-[22px] h-[22px] text-[#f95959]" />
                  <span>{row.label}</span>
                </span>
                <span className="flex items-center gap-1.5 text-[12.5px] text-[#768096]">
                  {row.right && <span>{row.right}</span>}
                  <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
                </span>
              </button>
            );
          })}
        </section>
      </div>

      {/* Floating "Add to Desktop" Pill (exact match to uploaded Image 2 & 4) */}
      {showPwaPill && (
        <div className="fixed bottom-[86px] left-1/2 -translate-x-1/2 z-[140] flex items-center">
          <div className="h-[41px] pl-3 pr-2 rounded-full daman-gradient shadow-[0_6px_16px_rgba(249,89,89,0.38)] flex items-center gap-2 text-white">
            <img
              src="/daman/ui/pwa-icon.ico"
              alt=""
              className="w-[25px] h-[25px] rounded-md bg-white p-0.5 object-contain shrink-0"
            />
            <button
              type="button"
              onClick={() => setInfoModal("download")}
              className="text-[12.5px] font-bold whitespace-nowrap pr-1"
            >
              Add to Desktop
            </button>
            <button
              type="button"
              onClick={() => setShowPwaPill(false)}
              className="w-5 h-5 flex items-center justify-center opacity-85 hover:opacity-100"
              aria-label="Close Add to Desktop"
            >
              <img src="/daman/ui/pwa-close.svg" alt="" className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Right-side Floating Circles Stack (outside app column on desktop like Image 4, compact support on narrow mobile) */}
      <div className="hidden min-[540px]:flex fixed bottom-6 right-5 z-[135] flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("zayran-open-first-deposit"))}
          className="w-[52px] h-[52px] rounded-full active:scale-95 transition hover:scale-105"
          aria-label="Reward Center"
        >
          <img
            src="/daman/ui/reward-center.png"
            alt="Rewards"
            className="w-full h-full object-contain drop-shadow"
          />
        </button>
        <Link
          href="/turntable"
          className="w-[52px] h-[52px] rounded-full active:scale-95 transition hover:scale-105"
          aria-label="Turntable Lottery"
        >
          <img
            src="/daman/ui/turntable-lottery.png"
            alt="Turntable"
            className="w-full h-full object-contain drop-shadow"
          />
        </Link>
        <Link
          href="/turntable"
          className="w-[52px] h-[52px] rounded-full active:scale-95 transition hover:scale-105"
          aria-label="Invite Wheel"
        >
          <img
            src="/daman/ui/big-turntable.png"
            alt="Spin"
            className="w-full h-full object-contain drop-shadow animate-spin-slow"
          />
        </Link>
        <button
          type="button"
          onClick={() => setInfoModal("support")}
          className="w-[52px] h-[52px] rounded-full active:scale-95 transition hover:scale-105"
          aria-label="Telegram Channel"
        >
          <img
            src="/daman/ui/tg-bg.png"
            alt="Telegram"
            className="w-full h-full object-contain drop-shadow"
          />
        </button>
        <Link
          href="/games/big-small"
          className="w-[52px] h-[52px] rounded-full bg-white shadow-md flex items-center justify-center p-1 active:scale-95 transition hover:scale-105"
          aria-label="Dragon Assistant"
        >
          <img
            src="/daman/ui/changlong.svg"
            alt="Dragon"
            className="w-full h-full object-contain"
          />
        </Link>
        <button
          type="button"
          onClick={() => setInfoModal("support")}
          className="w-[52px] h-[52px] rounded-full active:scale-95 transition hover:scale-105"
          aria-label="Customer Support"
        >
          <img
            src="/daman/ui/service.png"
            alt="Service"
            className="w-full h-full object-contain drop-shadow"
          />
        </button>
      </div>

      {/* Mobile compact floating support icon (prevents overlapping category cards) */}
      <div className="flex min-[540px]:hidden fixed bottom-[84px] right-2.5 z-[135] flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setInfoModal("support")}
          className="w-[42px] h-[42px] rounded-full active:scale-95 transition"
          aria-label="Customer Support"
        >
          <img
            src="/daman/ui/service.png"
            alt="Service"
            className="w-full h-full object-contain drop-shadow-md"
          />
        </button>
      </div>

      {/* Info Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-[500] bg-black/55 flex items-center justify-center p-5"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-[330px] bg-white rounded-[14px] overflow-hidden shadow-2xl animate-popup-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[46px] daman-gradient flex items-center justify-center text-white text-[16px] font-bold capitalize">
              {infoModal === "support"
                ? "24/7 Customer Service"
                : infoModal === "guide"
                ? "Beginner's Guide"
                : infoModal === "about"
                ? "About ZayranClub"
                : "Add to Desktop"}
            </div>
            <div className="p-5 text-[13px] text-[#768096] space-y-3 text-center leading-relaxed">
              {infoModal === "support" && (
                <p>
                  Official ZayranClub Support is available 24/7 inside the Account tab. Never share
                  your password with anyone privately.
                </p>
              )}
              {infoModal === "guide" && (
                <p>
                  1. Open Lottery or Platform recommendation games.
                  <br />
                  2. Select your prediction before the timer locks.
                  <br />
                  3. Visit Activity &amp; Promotion tabs daily for rewards.
                </p>
              )}
              {infoModal === "about" && (
                <p>
                  ZayranClub is a premium virtual-credit gaming experience offering Win Go,
                  Aviator, Chicken Road, Lucky Jet, Slots, Sports, Casino, Fishing, and Rummy.
                </p>
              )}
              {infoModal === "download" && (
                <p>
                  Tap your browser menu and choose <strong>Add to Home Screen</strong> to install
                  ZayranClub as a fast mobile web app.
                </p>
              )}
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="w-[82%] h-[38px] rounded-full daman-gradient text-white text-[14px] font-bold"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      <LanguageModal
        open={langOpen}
        value={lang}
        onSelect={setLang}
        onClose={() => setLangOpen(false)}
      />
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  count,
  href,
}: {
  icon?: "flame";
  title: string;
  count: string;
  href: string;
}) {
  return (
    <div className="h-[32px] flex items-center justify-between">
      <div className="flex items-center gap-2 min-w-0">
        {icon === "flame" ? (
          <img src="/daman/ui/hot.svg" alt="" className="w-[18px] h-[18px] shrink-0" style={{ filter: "invert(48%) sepia(87%) saturate(2258%) hue-rotate(334deg) brightness(102%) contrast(95%)" }} />
        ) : (
          <span className="w-[4.5px] h-[18px] rounded-full bg-[#f95959] shrink-0" />
        )}
        <h2 className="text-[17px] font-bold text-[#1e2637] truncate">{title}</h2>
      </div>
      <Link
        href={href}
        className="h-[23px] min-w-[68px] px-2.5 rounded-[5px] border border-[#b6bcc8] flex items-center justify-center gap-1 text-[12px] shrink-0 bg-white/70"
      >
        <span className="text-[#768096]">All</span>
        <span className="text-[#f95959] font-semibold">{count}</span>
        <ChevronRight className="w-3.5 h-3.5 text-[#768096]" />
      </Link>
    </div>
  );
}
