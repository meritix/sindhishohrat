import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Req, HttpCode } from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/event.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtGuard } from '../auth/guards/optional-jwt.guard';

@Controller('api/v1/events')
export class EventsController {
  constructor(private events: EventsService) {}

  @Get()
  @UseGuards(OptionalJwtGuard)
  async list(
    @Req() req: { user?: { id: string } },
    @Query('category') category?: string,
    @Query('past') past?: string,
    @Query('cursor') cursor?: string,
  ) {
    const result = await this.events.list({ upcoming: past !== 'true', category, cursor, userId: req.user?.id });
    return { data: result };
  }

  @Get('search')
  async search(@Query('q') q: string) {
    return { data: await this.events.search(q ?? '') };
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  async mine(@Req() req: { user: { id: string } }) {
    return { data: await this.events.mine(req.user.id) };
  }

  @Get(':id')
  @UseGuards(OptionalJwtGuard)
  async getOne(@Req() req: { user?: { id: string } }, @Param('id') id: string) {
    return { data: await this.events.getOne(id, req.user?.id) };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Req() req: { user: { id: string } }, @Body() dto: CreateEventDto) {
    return { data: await this.events.create(req.user.id, dto) };
  }

  @Post(':id/register')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  async register(@Req() req: { user: { id: string } }, @Param('id') id: string) {
    return { data: await this.events.register(req.user.id, id) };
  }

  @Delete(':id/register')
  @UseGuards(JwtAuthGuard)
  async unregister(@Req() req: { user: { id: string } }, @Param('id') id: string) {
    return { data: await this.events.unregister(req.user.id, id) };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async cancel(@Req() req: { user: { id: string; isAdmin?: boolean } }, @Param('id') id: string) {
    return { data: await this.events.cancel(req.user.id, id, req.user.isAdmin) };
  }
}
