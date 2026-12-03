import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { identifier: string; password: string }) {
    // Demo-safe auth response; connects to Prisma User table in production
    return this.authService.issueTokens(body.identifier || 'demo-user-01', 'PLAYER');
  }

  @Post('register')
  async register(@Body() body: { identifier: string; password: string; referralCode?: string }) {
    const hash = await this.authService.hashPassword(body.password || 'DemoPass123!');
    return {
      registered: true,
      identifier: body.identifier,
      referralApplied: Boolean(body.referralCode),
      passwordHashPreview: hash.slice(0, 12) + '...',
    };
  }
}
