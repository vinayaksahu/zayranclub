import { Body, Controller, Get, Post } from '@nestjs/common';
import { ChickenRoadDifficulty, GameEngineService } from './game-engine.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller('games')
export class GamesController {
  constructor(
    private readonly engine: GameEngineService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  async listGames() {
    try {
      const dbGames = await this.prisma.game.findMany({ orderBy: { createdAt: 'asc' } });
      if (dbGames.length > 0) {
        return dbGames.map((g) => ({
          id: g.id,
          type: g.type,
          name: g.name,
          description: g.description,
          isActive: g.isActive,
          minWager: Number(g.minWager),
          maxWager: Number(g.maxWager),
          config: g.config,
        }));
      }
    } catch {
      // Fallback when offline
    }
    return [
      { id: 'big-small', type: 'BIG_SMALL', name: 'Royal Big Small (Win Go)', isActive: true, minWager: 10, maxWager: 10000 },
      { id: 'crash', type: 'CRASH', name: 'Royal Ascent Crash', isActive: true, minWager: 10, maxWager: 10000 },
      { id: 'andar-bahar', type: 'ANDAR_BAHAR', name: 'Dubai Andar Bahar', isActive: true, minWager: 10, maxWager: 10000 },
      { id: 'mines', type: 'MINES', name: 'Vault Mines', isActive: true, minWager: 10, maxWager: 10000 },
      { id: 'rummy', type: 'RUMMY', name: 'Royal Rummy', isActive: true, minWager: 20, maxWager: 10000 },
      { id: 'k3-lotre', type: 'K3_LOTRE', name: 'K3 Lotre', isActive: true, minWager: 10, maxWager: 5000 },
      { id: '5d-lotre', type: 'FIVE_D_LOTRE', name: '5D Lotre', isActive: true, minWager: 10, maxWager: 5000 },
    ];
  }

  @Post('big-small/play')
  playBigSmall(@Body() body: { choice: 'BIG' | 'SMALL'; wager: number }) {
    return this.engine.playBigSmall(body.choice, Number(body.wager));
  }

  @Post('andar-bahar/play')
  playAndarBahar(@Body() body: { choice: 'ANDAR' | 'BAHAR'; wager: number }) {
    return this.engine.playAndarBahar(body.choice, Number(body.wager));
  }

  @Post('rummy/play')
  playRummy(@Body() body: { wager: number; mode?: 'POINTS' | 'POOL' | 'DEALS' }) {
    return this.engine.playRummy(Number(body.wager), body.mode || 'POINTS');
  }

  @Post('mines/start')
  startMines(@Body() body: { mineCount: number }) {
    const board = this.engine.generateMinesBoard(Number(body.mineCount));
    // Never expose secret mines array to frontend
    return {
      sessionId: board.outcomeHash.slice(0, 16),
      outcomeHash: board.outcomeHash,
      mineCount: body.mineCount,
    };
  }

  @Post('crash/round')
  startCrashRound() {
    const round = this.engine.generateCrashPoint();
    return {
      sessionId: round.outcomeHash.slice(0, 16),
      outcomeHash: round.outcomeHash,
    };
  }

  @Post('chicken-road/start')
  startChickenRoad(@Body() body: { difficulty?: ChickenRoadDifficulty; rtp?: number }) {
    const difficulty = body?.difficulty || 'EASY';
    const run = this.engine.generateChickenRoadRun(difficulty, Number(body?.rtp) || 97);
    // Never expose trap lane ahead of time
    return {
      sessionId: run.outcomeHash.slice(0, 16),
      outcomeHash: run.outcomeHash,
      difficulty: run.difficulty,
      lanes: run.lanes,
      multipliers: run.multipliers,
    };
  }

  @Post('tower-rush/start')
  startTowerRush(@Body() body: { maxFloors?: number }) {
    const run = this.engine.generateTowerRushRun(Number(body?.maxFloors) || 25);
    return {
      sessionId: run.outcomeHash.slice(0, 16),
      outcomeHash: run.outcomeHash,
      maxFloors: run.maxFloors,
      bonusFloors: run.bonusFloors,
    };
  }
}
