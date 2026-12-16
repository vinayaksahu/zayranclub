import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaService } from './prisma/prisma.service';
import { GameEngineService } from './games/game-engine.service';
import { GamesController } from './games/games.controller';
import { CrashGateway } from './games/crash.gateway';
import { WalletService } from './wallet/wallet.service';
import { WalletController } from './wallet/wallet.controller';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { AdminController } from './admin/admin.controller';
import { AdminService } from './admin/admin.service';
import { AdminGuard } from './admin/admin.guard';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'zayranclub-dev-secret-change-in-prod',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [GamesController, WalletController, AuthController, AdminController],
  providers: [
    PrismaService,
    GameEngineService,
    CrashGateway,
    WalletService,
    AuthService,
    AdminService,
    AdminGuard,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
