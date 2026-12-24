import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { VillagesService } from './villages.service';
import { CreateVillageDto, LinkVillageDto } from './dto/village.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../admin/guards/admin.guard';

@Controller('api/v1/villages')
export class VillagesController {
  constructor(private svc: VillagesService) {}

  @Get()
  async leaderboard(@Query('state') state?: string, @Query('limit') limit?: string) {
    return { data: await this.svc.leaderboard(state, limit ? +limit : 50) };
  }

  @Get('states')
  async states() {
    return { data: await this.svc.states() };
  }

  @Get('search')
  async search(@Query('q') q: string) {
    return { data: await this.svc.search(q ?? '') };
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return { data: await this.svc.getOne(id) };
  }

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  async create(@Body() dto: CreateVillageDto) {
    return { data: await this.svc.create(dto) };
  }

  @Post('link')
  @UseGuards(JwtAuthGuard)
  async link(@Request() req: { user: { id: string } }, @Body() dto: LinkVillageDto) {
    return { data: await this.svc.linkUser(req.user.id, dto) };
  }
}
