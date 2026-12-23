export type DamanCategoryId =
  | "popular"
  | "lottery"
  | "casino"
  | "slots"
  | "sports"
  | "rummy"
  | "fishing"
  | "original";

export interface DamanCategoryMeta {
  id: DamanCategoryId;
  label: string;
  img: string;
  bg: string;
  wide?: boolean;
  labelPos: "bottom" | "top";
  countLabel: string;
}

export interface DamanGameCard {
  id: string;
  name: string;
  img: string;
  href: string;
  rtp?: number;
  badge?: string;
}

export const DAMAN_CATEGORIES: DamanCategoryMeta[] = [
  {
    id: "popular",
    label: "Popular",
    img: "/daman/categories/popular.png",
    bg: "/daman/categories/bg-popular.png",
    wide: true,
    labelPos: "bottom",
    countLabel: "6",
  },
  {
    id: "lottery",
    label: "Lottery",
    img: "/daman/categories/lottery.png",
    bg: "/daman/categories/bg-lottery.png",
    wide: true,
    labelPos: "bottom",
    countLabel: "5",
  },
  {
    id: "casino",
    label: "Casino",
    img: "/daman/categories/casino.png",
    bg: "/daman/categories/bg-casino.png",
    labelPos: "top",
    countLabel: "6",
  },
  {
    id: "slots",
    label: "Slots",
    img: "/daman/categories/slots.png",
    bg: "/daman/categories/bg-slots.png",
    labelPos: "top",
    countLabel: "10",
  },
  {
    id: "sports",
    label: "Sports",
    img: "/daman/categories/sports.png",
    bg: "/daman/categories/bg-sports.png",
    labelPos: "top",
    countLabel: "5",
  },
  {
    id: "rummy",
    label: "Rummy",
    img: "/daman/categories/rummy.png",
    bg: "/daman/categories/bg-rummy.png",
    labelPos: "bottom",
    countLabel: "3",
  },
  {
    id: "fishing",
    label: "Fishing",
    img: "/daman/categories/fishing.png",
    bg: "/daman/categories/bg-fishing.png",
    labelPos: "bottom",
    countLabel: "25",
  },
  {
    id: "original",
    label: "Original",
    img: "/daman/categories/original.png",
    bg: "/daman/categories/bg-original.png",
    labelPos: "bottom",
    countLabel: "114",
  },
];

export const RECOMMENDED_HOME_GAMES: DamanGameCard[] = [
  { id: "rec-1", img: "/daman/games/rec-aviator1.jpeg", name: "Aviator", rtp: 97.49, href: "/games/aviator" },
  { id: "rec-2", img: "/daman/games/rec-aviator2.png", name: "Aviator Pro", rtp: 96.8, href: "/games/aviator" },
  { id: "rec-3", img: "/daman/games/rec-wingo.png", name: "Win Go", rtp: 97.6, href: "/games/big-small" },
  { id: "rec-4", img: "/daman/games/rec-124.png", name: "Vortex", rtp: 96.92, href: "/games/tower-rush" },
  { id: "rec-5", img: "/daman/games/rec-121.png", name: "Chicken Road", rtp: 97.66, href: "/games/chicken-road" },
  { id: "rec-6", img: "/daman/games/rec-jili51.png", name: "Money Coming", rtp: 96.48, href: "/games/lucky-jet" },
];

export const LOTTERY_GAMES: DamanGameCard[] = [
  { id: "lot-1", img: "/daman/games/lot-wingo.png", name: "Win Go", rtp: 97.6, href: "/games/big-small" },
  { id: "lot-2", img: "/daman/games/lot-motorace.png", name: "MotoRace", rtp: 97.1, href: "/games/lucky-jet" },
  { id: "lot-3", img: "/daman/games/lot-k3.png", name: "K3", rtp: 96.9, href: "/games/big-small?mode=3" },
  { id: "lot-4", img: "/daman/games/lot-5d.png", name: "5D", rtp: 96.85, href: "/games/big-small?mode=5" },
  { id: "lot-5", img: "/daman/games/lot-trx.png", name: "Trx Win Go", rtp: 97.4, href: "/games/big-small?mode=1" },
];

export const ORIGINAL_GAMES: DamanGameCard[] = [
  { id: "orig-1", img: "/daman/games/rec-aviator1.jpeg", name: "Aviator", rtp: 97.49, href: "/games/aviator" },
  { id: "orig-2", img: "/daman/games/rec-aviator2.png", name: "Aviator Classic", rtp: 96.8, href: "/games/aviator" },
  { id: "orig-3", img: "/daman/games/orig-910.png", name: "Mines", rtp: 97.12, href: "/games/mines" },
  { id: "orig-4", img: "/daman/games/rec-124.png", name: "Tower Rush", rtp: 96.92, href: "/games/tower-rush" },
  { id: "orig-5", img: "/daman/games/rec-121.png", name: "Chicken Road", rtp: 97.66, href: "/games/chicken-road" },
  { id: "orig-6", img: "/daman/games/orig-810.jpg", name: "Lucky Jet", rtp: 97.28, href: "/games/lucky-jet" },
];

export const SLOT_VENDORS: DamanGameCard[] = [
  { id: "sv-1", img: "/daman/games/slot-1.png", name: "JILI Slots", rtp: 97.3, href: "/home/AllGames?type=slots" },
  { id: "sv-2", img: "/daman/games/slot-2.png", name: "PG Slots", rtp: 96.9, href: "/home/AllGames?type=slots" },
  { id: "sv-3", img: "/daman/games/slot-3.png", name: "CQ9 Slots", rtp: 96.7, href: "/home/AllGames?type=slots" },
  { id: "sv-4", img: "/daman/games/slot-4.png", name: "JDB Slots", rtp: 96.8, href: "/home/AllGames?type=slots" },
  { id: "sv-5", img: "/daman/games/slot-5.png", name: "PP Slots", rtp: 97.0, href: "/home/AllGames?type=slots" },
  { id: "sv-6", img: "/daman/games/slot-6.png", name: "MG Slots", rtp: 96.5, href: "/home/AllGames?type=slots" },
];

export const SPORT_VENDORS: DamanGameCard[] = [
  { id: "sp-1", img: "/daman/games/sport-1.png", name: "SABA Sports", rtp: 96.5, href: "/lobby", badge: "Sports" },
  { id: "sp-2", img: "/daman/games/sport-2.png", name: "IM Sports", rtp: 96.3, href: "/lobby", badge: "Sports" },
  { id: "sp-3", img: "/daman/games/sport-3.png", name: "CMD368", rtp: 96.4, href: "/lobby", badge: "Sports" },
  { id: "sp-4", img: "/daman/games/sport-4.png", name: "Wicked Sports", rtp: 96.1, href: "/lobby", badge: "Sports" },
  { id: "sp-5", img: "/daman/games/sport-5.png", name: "9Wickets", rtp: 96.7, href: "/lobby", badge: "Sports" },
];

export const CASINO_GAMES: DamanGameCard[] = [
  { id: "cas-1", img: "/daman/games/casino-1.png", name: "Crazy Time", rtp: 96.08, href: "/lobby" },
  { id: "cas-2", img: "/daman/games/casino-2.png", name: "Lightning Roulette", rtp: 97.3, href: "/lobby" },
  { id: "cas-3", img: "/daman/games/casino-3.png", name: "American Roulette", rtp: 96.8, href: "/lobby" },
  { id: "cas-4", img: "/daman/games/casino-4.png", name: "Andar Bahar", rtp: 97.5, href: "/games/andar-bahar" },
  { id: "cas-5", img: "/daman/games/casino-5.png", name: "AG Live Roulette", rtp: 97.1, href: "/lobby" },
  { id: "cas-6", img: "/daman/games/casino-6.png", name: "Bac Bo", rtp: 97.2, href: "/lobby" },
];

export const FISHING_GAMES: DamanGameCard[] = [
  { id: "fi-1", img: "/daman/games/fish-1.png", name: "Jackpot Fishing", rtp: 97.0, href: "/lobby" },
  { id: "fi-2", img: "/daman/games/fish-2.png", name: "Happy Fishing", rtp: 96.8, href: "/lobby" },
  { id: "fi-3", img: "/daman/games/fish-3.png", name: "Royal Fishing", rtp: 97.1, href: "/lobby" },
  { id: "fi-4", img: "/daman/games/fish-4.png", name: "Dragon Fortune", rtp: 96.9, href: "/lobby" },
  { id: "fi-5", img: "/daman/games/fish-5.png", name: "Mega Fishing", rtp: 97.2, href: "/lobby" },
  { id: "fi-6", img: "/daman/games/fish-6.png", name: "Bombing Fishing", rtp: 96.7, href: "/lobby" },
];

export const RUMMY_VENDORS: DamanGameCard[] = [
  { id: "rm-1", img: "/daman/games/rummy-1.png", name: "365 Rummy", rtp: 97.1, href: "/games/rummy", badge: "Rummy" },
  { id: "rm-2", img: "/daman/games/rummy-2.png", name: "V8 Poker", rtp: 96.9, href: "/games/rummy", badge: "Rummy" },
  { id: "rm-3", img: "/daman/games/rummy-3.png", name: "KOOLBET Rummy", rtp: 97.0, href: "/games/rummy", badge: "Rummy" },
];

export const ALL_GAMES_CATALOG: Record<DamanCategoryId, DamanGameCard[]> = {
  popular: [
    { id: "p-1", img: "/daman/games/all/jili-51.png", name: "Money Coming", rtp: 97.18, href: "/games/lucky-jet" },
    { id: "p-2", img: "/daman/games/all/jili-109.png", name: "Fortune Gems", rtp: 97.38, href: "/games/big-small" },
    { id: "p-3", img: "/daman/games/all/jili-223.png", name: "Fortune Gems 2", rtp: 97.47, href: "/games/tower-rush" },
    { id: "p-4", img: "/daman/games/all/jili-49.png", name: "Super Ace", rtp: 96.91, href: "/games/chicken-road" },
    { id: "p-5", img: "/daman/games/all/jili-300.png", name: "Fortune Gems 3", rtp: 96.71, href: "/games/big-small" },
    { id: "p-6", img: "/daman/games/all/jili-134.png", name: "Mega Ace", rtp: 97.7, href: "/games/aviator" },
    { id: "p-7", img: "/daman/games/all/jili-35.png", name: "Crazy 777", rtp: 96.88, href: "/games/lucky-jet" },
    { id: "p-8", img: "/daman/games/all/jili-103.png", name: "Golden Empire", rtp: 97.05, href: "/games/tower-rush" },
    { id: "p-9", img: "/daman/games/all/jili-27.png", name: "777", rtp: 96.62, href: "/games/big-small" },
    { id: "p-10", img: "/daman/games/all/jili-77.png", name: "Boxing King", rtp: 97.14, href: "/games/chicken-road" },
    { id: "p-11", img: "/daman/games/all/jili-229.png", name: "Mines", rtp: 97.42, href: "/games/mines" },
    { id: "p-12", img: "/daman/games/all/jili-235.png", name: "Limbo", rtp: 97.56, href: "/games/aviator" },
    { id: "p-13", img: "/daman/games/rec-aviator1.jpeg", name: "Aviator", rtp: 97.49, href: "/games/aviator" },
    { id: "p-14", img: "/daman/games/rec-wingo.png", name: "Win Go", rtp: 97.6, href: "/games/big-small" },
    { id: "p-15", img: "/daman/games/rec-121.png", name: "Chicken Road", rtp: 97.66, href: "/games/chicken-road" },
    { id: "p-16", img: "/daman/games/all/jili-145.png", name: "Neko Fortune", rtp: 96.95, href: "/games/big-small" },
    { id: "p-17", img: "/daman/games/all/jili-21.png", name: "Fa Fa Fa", rtp: 96.79, href: "/games/lucky-jet" },
    { id: "p-18", img: "/daman/games/all/jili-259.png", name: "Charge Buffalo Ascent", rtp: 97.24, href: "/games/tower-rush" },
  ],
  lottery: LOTTERY_GAMES,
  casino: [
    ...CASINO_GAMES,
    { id: "cas-7", img: "/daman/games/all/jili-49.png", name: "Super Ace Live", rtp: 96.91, href: "/games/andar-bahar" },
    { id: "cas-8", img: "/daman/games/all/jili-109.png", name: "Fortune Table", rtp: 97.1, href: "/lobby" },
    { id: "cas-9", img: "/daman/games/rec-wingo.png", name: "Win Go Live", rtp: 97.6, href: "/games/big-small" },
  ],
  slots: [
    { id: "sl-1", img: "/daman/games/all/jili-51.png", name: "Money Coming", rtp: 97.18, href: "/lobby" },
    { id: "sl-2", img: "/daman/games/all/jili-109.png", name: "Fortune Gems", rtp: 97.38, href: "/lobby" },
    { id: "sl-3", img: "/daman/games/all/jili-223.png", name: "Fortune Gems 2", rtp: 97.47, href: "/lobby" },
    { id: "sl-4", img: "/daman/games/all/jili-300.png", name: "Fortune Gems 3", rtp: 96.71, href: "/lobby" },
    { id: "sl-5", img: "/daman/games/all/jili-49.png", name: "Super Ace", rtp: 96.91, href: "/lobby" },
    { id: "sl-6", img: "/daman/games/all/jili-134.png", name: "Mega Ace", rtp: 97.7, href: "/lobby" },
    { id: "sl-7", img: "/daman/games/all/jili-35.png", name: "Crazy 777", rtp: 96.88, href: "/lobby" },
    { id: "sl-8", img: "/daman/games/all/jili-27.png", name: "777", rtp: 96.62, href: "/lobby" },
    { id: "sl-9", img: "/daman/games/all/jili-103.png", name: "Golden Empire", rtp: 97.05, href: "/lobby" },
    { id: "sl-10", img: "/daman/games/all/jili-77.png", name: "Boxing King", rtp: 97.14, href: "/lobby" },
    { id: "sl-11", img: "/daman/games/all/jili-21.png", name: "Fa Fa Fa", rtp: 96.79, href: "/lobby" },
    { id: "sl-12", img: "/daman/games/all/jili-23.png", name: "Candy Baby", rtp: 96.54, href: "/lobby" },
    { id: "sl-13", img: "/daman/games/all/jili-87.png", name: "Book of Gold", rtp: 97.12, href: "/lobby" },
    { id: "sl-14", img: "/daman/games/all/jili-126.png", name: "Bone Fortune", rtp: 96.96, href: "/lobby" },
    { id: "sl-15", img: "/daman/games/all/jili-145.png", name: "Neko Fortune", rtp: 96.95, href: "/lobby" },
    { id: "sl-16", img: "/daman/games/all/jili-259.png", name: "Charge Buffalo Ascent", rtp: 97.24, href: "/lobby" },
    ...SLOT_VENDORS,
  ],
  sports: SPORT_VENDORS,
  rummy: RUMMY_VENDORS,
  fishing: [
    ...FISHING_GAMES,
    { id: "fi-7", img: "/daman/games/all/jili-119.png", name: "All-Star Fishing", rtp: 97.15, href: "/lobby" },
    { id: "fi-8", img: "/daman/games/all/jili-212.png", name: "Dinosaur Tycoon II", rtp: 97.08, href: "/lobby" },
    { id: "fi-9", img: "/daman/games/all/jili-23.png", name: "Ocean Candy", rtp: 96.81, href: "/lobby" },
  ],
  original: [
    ...ORIGINAL_GAMES,
    { id: "orig-7", img: "/daman/games/all/jili-229.png", name: "Mines Classic", rtp: 97.42, href: "/games/mines" },
    { id: "orig-8", img: "/daman/games/all/jili-235.png", name: "Limbo", rtp: 97.56, href: "/games/aviator" },
    { id: "orig-9", img: "/daman/games/all/jili-51.png", name: "Money Coming", rtp: 97.18, href: "/games/lucky-jet" },
    { id: "orig-10", img: "/daman/games/all/jili-49.png", name: "Super Ace", rtp: 96.91, href: "/games/chicken-road" },
    { id: "orig-11", img: "/daman/games/all/jili-109.png", name: "Fortune Gems", rtp: 97.38, href: "/games/big-small" },
    { id: "orig-12", img: "/daman/games/all/jili-223.png", name: "Fortune Gems 2", rtp: 97.47, href: "/games/tower-rush" },
  ],
};
