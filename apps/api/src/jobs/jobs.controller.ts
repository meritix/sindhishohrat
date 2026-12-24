import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/job.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('api/v1/jobs')
export class JobsController {
  constructor(private jobs: JobsService) {}

  @Get()
  async list(
    @Query('type') type?: string,
    @Query('category') category?: string,
    @Query('remote') remote?: string,
    @Query('cursor') cursor?: string,
  ) {
    const result = await this.jobs.list({ type, category, remote: remote === 'true', cursor });
    return { data: result };
  }

  @Get('search')
  async search(@Query('q') q: string) {
    return { data: await this.jobs.search(q ?? '') };
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  async mine(@Req() req: { user: { id: string } }) {
    return { data: await this.jobs.mine(req.user.id) };
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return { data: await this.jobs.getOne(id) };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Req() req: { user: { id: string } }, @Body() dto: CreateJobDto) {
    return { data: await this.jobs.create(req.user.id, dto) };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Req() req: { user: { id: string; isAdmin?: boolean } }, @Param('id') id: string) {
    return { data: await this.jobs.deactivate(req.user.id, id, req.user.isAdmin) };
  }
}
