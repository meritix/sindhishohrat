import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
  // Don't throw on missing/invalid token — just leave req.user undefined
  handleRequest<T>(_err: unknown, user: T): T {
    return user;
  }
}
