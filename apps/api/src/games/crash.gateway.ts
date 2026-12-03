import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { GameEngineService } from './game-engine.service';

@WebSocketGateway({ cors: { origin: '*' } })
export class CrashGateway {
  @WebSocketServer()
  server: Server;

  constructor(private readonly engine: GameEngineService) {}

  @SubscribeMessage('crash:start')
  handleStartRound(@MessageBody() data: { wager: number }) {
    const { crashPoint, outcomeHash } = this.engine.generateCrashPoint();
    this.server.emit('crash:round', {
      status: 'RUNNING',
      crashPoint,
      outcomeHash,
      wager: data?.wager ?? 100,
    });
    return { ok: true, outcomeHash };
  }
}
