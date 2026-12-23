import { Controller, Get, Post, Param, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface AuthedRequest extends Request {
  user: { id: string; email: string };
}

@Controller('api/v1/notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private notifications: NotificationsService) {}

  @Get()
  async list(@Request() req: AuthedRequest) {
    const data = await this.notifications.list(req.user.id);
    return { data };
  }

  @Get('unread-count')
  async unreadCount(@Request() req: AuthedRequest) {
    const data = await this.notifications.unreadCount(req.user.id);
    return { data };
  }

  @Post(':id/read')
  @HttpCode(HttpStatus.NO_CONTENT)
  async markRead(@Request() req: AuthedRequest, @Param('id') id: string) {
    await this.notifications.markRead(req.user.id, id);
  }

  @Post('read-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  async markAllRead(@Request() req: AuthedRequest) {
    await this.notifications.markAllRead(req.user.id);
  }
}
