import { Controller, Get, Post, Delete, Patch, Param, Body, Query, UseGuards, Req } from '@nestjs/common';
import { NewsService } from './news.service';
import { CreateNewsDto } from './dto/news.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtGuard } from '../auth/guards/optional-jwt.guard';

@Controller('api/v1/news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @UseGuards(OptionalJwtGuard)
  @Get()
  async list(@Query('cursor') cursor?: string) {
    return { data: await this.newsService.list(cursor) };
  }

  @UseGuards(OptionalJwtGuard)
  @Get('search')
  async search(@Query('q') q = '') {
    return { data: await this.newsService.search(q) };
  }

  @UseGuards(OptionalJwtGuard)
  @Get(':id')
  async getOne(@Param('id') id: string) {
    return { data: await this.newsService.getOne(id) };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: CreateNewsDto, @Req() req: any) {
    return { data: await this.newsService.create(req.user.id, dto) };
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/pin')
  async pin(@Param('id') id: string, @Req() req: any) {
    return { data: await this.newsService.pin(id, req.user.id, req.user.isAdmin, true) };
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/unpin')
  async unpin(@Param('id') id: string, @Req() req: any) {
    return { data: await this.newsService.pin(id, req.user.id, req.user.isAdmin, false) };
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    await this.newsService.remove(id, req.user.id, req.user.isAdmin);
    return { data: { success: true } };
  }
}
