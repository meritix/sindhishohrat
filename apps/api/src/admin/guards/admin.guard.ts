import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<{ user?: { id: string } }>();
    if (!req.user?.id) throw new ForbiddenException('Not authenticated');
    const user = await this.prisma.user.findUnique({ where: { id: req.user.id }, select: { isAdmin: true } });
    if (!user?.isAdmin) throw new ForbiddenException('Admin access required');
    return true;
  }
}
