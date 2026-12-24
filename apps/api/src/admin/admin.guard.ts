import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';

const ADMIN_ROLES = new Set([
  'SUPER_ROOT_ADMIN',
  'SUPER_ADMIN',
  'ADMIN',
  'FINANCE_ADMIN',
  'SUPPORT_ADMIN',
]);

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const claims = this.authService.verifyAccessToken(req.headers?.authorization);
    if (!claims) {
      throw new UnauthorizedException('Admin authentication required');
    }
    if (!ADMIN_ROLES.has(claims.role)) {
      throw new ForbiddenException('Insufficient admin role privileges');
    }
    req.adminUser = claims;
    return true;
  }
}
