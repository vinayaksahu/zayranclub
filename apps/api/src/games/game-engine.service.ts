import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

export interface BigSmallOutcome {
  dice: [number, number, number];
  sum: number;
  result: 'BIG' | 'SMALL';
  isWin: boolean;
  multiplier: number;
  payout: number;
  serverSeed: string;
  outcomeHash: string;
}

export interface AndarBaharOutcome {
  jokerCard: string;
  winningSide: 'ANDAR' | 'BAHAR';
  dealtCards: { side: 'ANDAR' | 'BAHAR'; card: string }[];
  isWin: boolean;
  multiplier: number;
  payout: number;
  serverSeed: string;
  outcomeHash: string;
}

export interface RummyOutcome {
  jokerRank: string;
  playerHand: string[];
  dealerHand: string[];
  playerScore: number;
  dealerScore: number;
  winner: 'PLAYER' | 'DEALER';
  isWin: boolean;
  multiplier: number;
  payout: number;
  serverSeed: string;
  outcomeHash: string;
}

export type ChickenRoadDifficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'DAREDEVIL';

export const CHICKEN_ROAD_PROFILES: Record<
  ChickenRoadDifficulty,
  { lanes: number; hazardChance: number; label: string }
> = {
  EASY: { lanes: 24, hazardChance: 1 / 25, label: 'Easy' },
  MEDIUM: { lanes: 22, hazardChance: 3 / 25, label: 'Medium' },
  HARD: { lanes: 20, hazardChance: 5 / 25, label: 'Hard' },
  DAREDEVIL: { lanes: 15, hazardChance: 10 / 25, label: 'Daredevil' },
};

export interface ChickenRoadRun {
  difficulty: ChickenRoadDifficulty;
  lanes: number;
  trapLane: number | null;
  multipliers: number[];
  serverSeed: string;
  outcomeHash: string;
}

export interface TowerRushRun {
  maxFloors: number;
  bonusFloors: number[];
  serverSeed: string;
  outcomeHash: string;
}

@Injectable()
export class GameEngineService {
  generateServerSeed(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  hashOutcome(serverSeed: string, payload: unknown): string {
    return crypto
      .createHmac('sha256', serverSeed)
      .update(JSON.stringify(payload))
      .digest('hex');
  }

  // GAME 1: BIG SMALL (3 Dice, 3-10 SMALL, 11-18 BIG)
  playBigSmall(choice: 'BIG' | 'SMALL', wager: number): BigSmallOutcome {
    const serverSeed = this.generateServerSeed();
    const dice: [number, number, number] = [
      crypto.randomInt(1, 7),
      crypto.randomInt(1, 7),
      crypto.randomInt(1, 7),
    ];
    const sum = dice[0] + dice[1] + dice[2];
    const result: 'BIG' | 'SMALL' = sum >= 11 ? 'BIG' : 'SMALL';
    const isWin = choice === result;
    const multiplier = isWin ? 1.96 : 0;
    const payout = Number((wager * multiplier).toFixed(2));
    const outcomeHash = this.hashOutcome(serverSeed, { dice, sum, result });

    return { dice, sum, result, isWin, multiplier, payout, serverSeed, outcomeHash };
  }

  // GAME 2: ORIGINAL CRASH ("Royal Ascent")
  generateCrashPoint(): { crashPoint: number; serverSeed: string; outcomeHash: string } {
    const serverSeed = this.generateServerSeed();
    const h = parseInt(crypto.randomBytes(4).toString('hex'), 16);
    const e = 2 ** 32;
    // 3% house edge
    const raw = Math.floor((100 * e - h) / (e - h)) / 100;
    const crashPoint = Math.max(1.0, Math.min(raw, 1000));
    const outcomeHash = this.hashOutcome(serverSeed, { crashPoint });
    return { crashPoint: Number(crashPoint.toFixed(2)), serverSeed, outcomeHash };
  }

  // GAME 3: ANDAR BAHAR
  playAndarBahar(choice: 'ANDAR' | 'BAHAR', wager: number): AndarBaharOutcome {
    const serverSeed = this.generateServerSeed();
    const suits = ['♠', '♥', '♦', '♣'];
    const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const deck: string[] = [];
    for (const s of suits) {
      for (const r of ranks) {
        deck.push(`${r}${s}`);
      }
    }
    // CSPRNG Fisher-Yates shuffle
    for (let i = deck.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    const jokerCard = deck[0];
    const jokerRank = jokerCard.slice(0, -1);
    const dealtCards: { side: 'ANDAR' | 'BAHAR'; card: string }[] = [];
    let winningSide: 'ANDAR' | 'BAHAR' = 'ANDAR';

    for (let i = 1; i < deck.length; i++) {
      const side: 'ANDAR' | 'BAHAR' = i % 2 === 1 ? 'ANDAR' : 'BAHAR';
      const card = deck[i];
      dealtCards.push({ side, card });
      if (card.slice(0, -1) === jokerRank) {
        winningSide = side;
        break;
      }
    }

    const isWin = choice === winningSide;
    const multiplier = isWin ? (winningSide === 'ANDAR' ? 1.9 : 2.0) : 0;
    const payout = Number((wager * multiplier).toFixed(2));
    const outcomeHash = this.hashOutcome(serverSeed, { jokerCard, winningSide, dealtCount: dealtCards.length });

    return { jokerCard, winningSide, dealtCards, isWin, multiplier, payout, serverSeed, outcomeHash };
  }

  // GAME 4: MINES (5x5 = 25 tiles)
  generateMinesBoard(mineCount: number): { mines: number[]; serverSeed: string; outcomeHash: string } {
    if (mineCount < 1 || mineCount > 24) {
      throw new Error('Mine count must be between 1 and 24');
    }
    const serverSeed = this.generateServerSeed();
    const indices = Array.from({ length: 25 }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const mines = indices.slice(0, mineCount).sort((a, b) => a - b);
    const outcomeHash = this.hashOutcome(serverSeed, { mines });
    return { mines, serverSeed, outcomeHash };
  }

  calculateMinesMultiplier(mineCount: number, safeRevealed: number): number {
    if (safeRevealed === 0) return 1;
    let prob = 1;
    for (let i = 0; i < safeRevealed; i++) {
      prob *= (25 - mineCount - i) / (25 - i);
    }
    // 3% house edge
    return Number((0.97 / prob).toFixed(4));
  }

  // GAME 5: ROYAL RUMMY (13-card simplified points round)
  playRummy(wager: number, mode: 'POINTS' | 'POOL' | 'DEALS' = 'POINTS'): RummyOutcome {
    const serverSeed = this.generateServerSeed();
    const suits = ['♠', '♥', '♦', '♣'];
    const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const deck: string[] = [];
    for (const s of suits) {
      for (const r of ranks) {
        deck.push(`${r}${s}`);
      }
    }
    for (let i = deck.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    const jokerRank = deck[0].slice(0, -1);
    const playerHand = deck.slice(1, 14);
    const dealerHand = deck.slice(14, 27);

    const scoreHand = (hand: string[]) =>
      hand.reduce((acc, card) => {
        const rank = card.slice(0, -1);
        if (rank === jokerRank) return acc;
        if (rank === 'A' || rank === 'K' || rank === 'Q' || rank === 'J' || rank === '10') return acc + 10;
        return acc + Number(rank);
      }, 0);

    const playerScore = scoreHand(playerHand);
    const dealerScore = scoreHand(dealerHand);
    const winner: 'PLAYER' | 'DEALER' = playerScore <= dealerScore ? 'PLAYER' : 'DEALER';
    const isWin = winner === 'PLAYER';
    const baseMult = mode === 'DEALS' ? 1.92 : mode === 'POOL' ? 1.94 : 1.95;
    const multiplier = isWin ? baseMult : 0;
    const payout = Number((wager * multiplier).toFixed(2));
    const outcomeHash = this.hashOutcome(serverSeed, { jokerRank, playerScore, dealerScore, winner, mode });

    return {
      jokerRank,
      playerHand,
      dealerHand,
      playerScore,
      dealerScore,
      winner,
      isWin,
      multiplier,
      payout,
      serverSeed,
      outcomeHash,
    };
  }

  // GAME 6: CHICKEN ROAD (step-multiplier lane crossing)
  calculateChickenRoadMultiplier(
    difficulty: ChickenRoadDifficulty,
    step: number,
    rtp = 97,
  ): number {
    if (step <= 0) return 1;
    const profile = CHICKEN_ROAD_PROFILES[difficulty];
    const safeProb = 1 - profile.hazardChance;
    const clampedRtp = Math.min(0.995, Math.max(0.8, rtp / 100));
    const raw = clampedRtp / Math.pow(safeProb, step);
    return Number(Math.max(1.01, Math.min(raw, 100000)).toFixed(2));
  }

  generateChickenRoadRun(
    difficulty: ChickenRoadDifficulty = 'EASY',
    rtp = 97,
  ): ChickenRoadRun {
    const profile = CHICKEN_ROAD_PROFILES[difficulty] ?? CHICKEN_ROAD_PROFILES.EASY;
    const serverSeed = this.generateServerSeed();
    const multipliers = Array.from({ length: profile.lanes }, (_, idx) =>
      this.calculateChickenRoadMultiplier(difficulty, idx + 1, rtp),
    );
    let trapLane: number | null = null;
    for (let lane = 1; lane <= profile.lanes; lane++) {
      const roll = crypto.randomInt(0, 10000) / 10000;
      if (roll < profile.hazardChance) {
        trapLane = lane;
        break;
      }
    }
    const outcomeHash = this.hashOutcome(serverSeed, { difficulty, trapLane });
    return {
      difficulty,
      lanes: profile.lanes,
      trapLane,
      multipliers,
      serverSeed,
      outcomeHash,
    };
  }

  // GAME 7: TOWER RUSH (floor-stacking multiplier)
  calculateTowerRushMultiplier(
    floorsStacked: number,
    perfectCount = 0,
    rtp = 97,
  ): number {
    if (floorsStacked <= 0) return 1;
    const clampedRtp = Math.min(0.995, Math.max(0.8, rtp / 100));
    const base = Math.pow(1.22, floorsStacked);
    const perfectBonus = 1 + perfectCount * 0.08;
    return Number(Math.min(1000, clampedRtp * base * perfectBonus).toFixed(2));
  }

  generateTowerRushRun(maxFloors = 25, bonusChancePct = 18): TowerRushRun {
    const serverSeed = this.generateServerSeed();
    const bonusFloors: number[] = [];
    for (let f = 3; f <= maxFloors; f++) {
      if (crypto.randomInt(0, 100) < bonusChancePct) {
        bonusFloors.push(f);
      }
    }
    const outcomeHash = this.hashOutcome(serverSeed, { maxFloors, bonusFloors });
    return { maxFloors, bonusFloors, serverSeed, outcomeHash };
  }
}
