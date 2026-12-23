import { Controller, Post, Delete, Get, Body, Param, Query, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ConnectionsService } from './connections.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SendConnectionDto } from './dto/send-connection.dto';

interface AuthedRequest extends Request {
  user: { id: string; email: string };
}

@Controller('api/v1/connections')
@UseGuards(JwtAuthGuard)
export class ConnectionsController {
  constructor(private connections: ConnectionsService) {}

  @Post()
  async send(@Request() req: AuthedRequest, @Body() dto: SendConnectionDto) {
    const data = await this.connections.send(req.user.id, dto.receiverId);
    return { data };
  }

  @Post(':id/accept')
  async accept(@Request() req: AuthedRequest, @Param('id') id: string) {
    const data = await this.connections.accept(req.user.id, id);
    return { data };
  }

  @Delete(':id/reject')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reject(@Request() req: AuthedRequest, @Param('id') id: string) {
    await this.connections.reject(req.user.id, id);
  }

  @Delete(':id/withdraw')
  @HttpCode(HttpStatus.NO_CONTENT)
  async withdraw(@Request() req: AuthedRequest, @Param('id') id: string) {
    await this.connections.withdraw(req.user.id, id);
  }

  @Get()
  async list(@Request() req: AuthedRequest) {
    const data = await this.connections.listConnections(req.user.id);
    return { data };
  }

  @Get('pending')
  async pending(@Request() req: AuthedRequest) {
    const data = await this.connections.listPending(req.user.id);
    return { data };
  }

  @Get('suggestions')
  async suggestions(@Request() req: AuthedRequest, @Query('limit') limit?: string) {
    const data = await this.connections.suggestions(req.user.id, limit ? parseInt(limit, 10) : 10);
    return { data };
  }

  @Get('status/:otherId')
  async status(@Request() req: AuthedRequest, @Param('otherId') otherId: string) {
    const data = await this.connections.statusWith(req.user.id, otherId);
    return { data };
  }
}
