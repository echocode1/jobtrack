import {
  Injectable,
  UnauthorizedException,
  createParamDecorator,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
export interface RequestUser {
  id: string;
  email: string;
}
type AuthedRequest = Request & { user?: RequestUser };
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedException('Sign in required');
    try {
      const p = await this.jwt.verifyAsync<{ sub: string; email: string }>(token);
      req.user = { id: p.sub, email: p.email };
      return true;
    } catch {
      throw new UnauthorizedException('Your session has expired. Please sign in again.');
    }
  }
}
export const CurrentUser = createParamDecorator(
  (_d: unknown, c: ExecutionContext): RequestUser =>
    c.switchToHttp().getRequest<AuthedRequest>().user as RequestUser,
);
