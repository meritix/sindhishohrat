import { Controller, Get, Post, Body, Param, Query, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';

interface AuthedRequest extends Request {
  user: { id: string; email: string };
}

@Controller('api/v1/conversations')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private messages: MessagesService) {}

  @Post()
  async getOrCreate(@Request() req: AuthedRequest, @Body() dto: CreateConversationDto) {
    const data = await this.messages.getOrCreateConversation(req.user.id, dto.otherUserId);
    return { data };
  }

  @Get()
  async list(@Request() req: AuthedRequest) {
    const data = await this.messages.listConversations(req.user.id);
    return { data };
  }

  @Get(':id/messages')
  async getMessages(
    @Request() req: AuthedRequest,
    @Param('id') id: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    const data = await this.messages.getMessages(req.user.id, id, cursor, limit ? parseInt(limit, 10) : 20);
    return { data };
  }

  @Post(':id/messages')
  async send(@Request() req: AuthedRequest, @Param('id') id: string, @Body() dto: SendMessageDto) {
    const data = await this.messages.sendMessage(req.user.id, id, dto);
    return { data };
  }

  @Post(':id/read')
  @HttpCode(HttpStatus.NO_CONTENT)
  async markRead(@Request() req: AuthedRequest, @Param('id') id: string) {
    await this.messages.markRead(req.user.id, id);
  }
}
