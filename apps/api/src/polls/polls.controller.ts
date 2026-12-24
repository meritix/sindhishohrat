import { Controller, Get, Post, Delete, Param, Body, Query, UseGuards, Req } from '@nestjs/common';
import { PollsService } from './polls.service';
import { CreatePollDto, VoteDto } from './dto/poll.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtGuard } from '../auth/guards/optional-jwt.guard';

@Controller('api/v1/polls')
export class PollsController {
  constructor(private readonly pollsService: PollsService) {}

  @UseGuards(OptionalJwtGuard)
  @Get()
  async list(@Query('cursor') cursor?: string, @Query('category') category?: string, @Req() req?: any) {
    return { data: await this.pollsService.list(cursor, category, req?.user?.id) };
  }

  @UseGuards(OptionalJwtGuard)
  @Get(':id')
  async getOne(@Param('id') id: string, @Req() req?: any) {
    return { data: await this.pollsService.getOne(id, req?.user?.id) };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: CreatePollDto, @Req() req: any) {
    return { data: await this.pollsService.create(req.user.id, dto) };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/vote')
  async vote(@Param('id') id: string, @Body() dto: VoteDto, @Req() req: any) {
    return { data: await this.pollsService.vote(id, req.user.id, dto) };
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id/vote')
  async unvote(@Param('id') id: string, @Req() req: any) {
    return { data: await this.pollsService.unvote(id, req.user.id) };
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    await this.pollsService.remove(id, req.user.id, req.user.isAdmin);
    return { data: { success: true } };
  }
}
