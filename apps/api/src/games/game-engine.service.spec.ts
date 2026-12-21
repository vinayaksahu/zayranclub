import { GameEngineService } from './game-engine.service';

describe('GameEngineService', () => {
  let service: GameEngineService;

  beforeEach(() => {
    service = new GameEngineService();
  });

  it('BigSmall returns 3 valid dice, sum, and accurate payout', () => {
    const res = service.playBigSmall('BIG', 100);
    expect(res.dice).toHaveLength(3);
    res.dice.forEach((d) => {
      expect(d).toBeGreaterThanOrEqual(1);
      expect(d).toBeLessThanOrEqual(6);
    });
    expect(res.sum).toBe(res.dice[0] + res.dice[1] + res.dice[2]);
    expect(res.isWin).toBe(res.sum >= 11);
    expect(res.payout).toBe(res.isWin ? 196 : 0);
    expect(res.outcomeHash).toHaveLength(64);
  });

  it('Crash generates crashPoint >= 1.00', () => {
    for (let i = 0; i < 20; i++) {
      const res = service.generateCrashPoint();
      expect(res.crashPoint).toBeGreaterThanOrEqual(1.0);
      expect(res.outcomeHash).toHaveLength(64);
    }
  });

  it('AndarBahar deals cards until joker rank matches', () => {
    const res = service.playAndarBahar('ANDAR', 100);
    expect(res.jokerCard).toBeTruthy();
    expect(res.dealtCards.length).toBeGreaterThanOrEqual(1);
    const lastCard = res.dealtCards[res.dealtCards.length - 1];
    expect(lastCard.side).toBe(res.winningSide);
    expect(lastCard.card.slice(0, -1)).toBe(res.jokerCard.slice(0, -1));
  });

  it('Mines generates exact mineCount unique indices in [0, 24] and progressive multiplier', () => {
    const board = service.generateMinesBoard(5);
    expect(board.mines).toHaveLength(5);
    expect(new Set(board.mines).size).toBe(5);
    board.mines.forEach((m) => {
      expect(m).toBeGreaterThanOrEqual(0);
      expect(m).toBeLessThanOrEqual(24);
    });
    const m1 = service.calculateMinesMultiplier(5, 1);
    const m2 = service.calculateMinesMultiplier(5, 2);
    expect(m1).toBeGreaterThan(1);
    expect(m2).toBeGreaterThan(m1);
  });

  it('Rummy deals 13-card hands and resolves winner', () => {
    const res = service.playRummy(100, 'POINTS');
    expect(res.playerHand).toHaveLength(13);
    expect(res.dealerHand).toHaveLength(13);
    expect(['PLAYER', 'DEALER']).toContain(res.winner);
    expect(res.outcomeHash).toHaveLength(64);
  });

  it('ChickenRoad generates increasing multipliers and valid trap lane bounds', () => {
    const run = service.generateChickenRoadRun('MEDIUM', 97);
    expect(run.lanes).toBe(22);
    expect(run.multipliers).toHaveLength(22);
    expect(run.multipliers[0]).toBeGreaterThan(1);
    expect(run.multipliers[run.multipliers.length - 1]).toBeGreaterThan(run.multipliers[0]);
    if (run.trapLane !== null) {
      expect(run.trapLane).toBeGreaterThanOrEqual(1);
      expect(run.trapLane).toBeLessThanOrEqual(run.lanes);
    }
    expect(run.outcomeHash).toHaveLength(64);
  });

  it('TowerRush generates monotonic floor multipliers with perfect bonus', () => {
    const base = service.calculateTowerRushMultiplier(5, 0, 97);
    const boosted = service.calculateTowerRushMultiplier(5, 3, 97);
    expect(base).toBeGreaterThan(1);
    expect(boosted).toBeGreaterThan(base);
    const run = service.generateTowerRushRun(20, 20);
    expect(run.maxFloors).toBe(20);
    run.bonusFloors.forEach((f) => {
      expect(f).toBeGreaterThanOrEqual(3);
      expect(f).toBeLessThanOrEqual(20);
    });
    expect(run.outcomeHash).toHaveLength(64);
  });
});
