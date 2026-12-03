import { Body, Controller, Get, Post } from '@nestjs/common';
import { GameEngineService } from './game-engine.service';

@Controller('games')
export class GamesController {
  constructor(private readonly engine: GameEngineService) {}

  @Get()
  listGames() {
    return [
      { id: 'big-small', type: 'BIG_SMALL', name: 'Royal Big Small', minWager: 10, maxWager: 10000 },
      { id: 'crash', type: 'CRASH', name: 'Royal Ascent Crash', minWager: 10, maxWager: 10000 },
      { id: 'andar-bahar', type: 'ANDAR_BAHAR', name: 'Dubai Andar Bahar', minWager: 10, maxWager: 10000 },
      { id: 'mines', type: 'MINES', name: 'Vault Mines', minWager: 10, maxWager: 10000 },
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
}
