import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Req } from '@nestjs/common';
import { DirectoryService } from './directory.service';
import { CreateListingDto, UpdateListingDto } from './dto/directory.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtGuard } from '../auth/guards/optional-jwt.guard';

@Controller('api/v1/directory')
export class DirectoryController {
  constructor(private readonly directoryService: DirectoryService) {}

  @UseGuards(OptionalJwtGuard)
  @Get()
  async list(
    @Query('cursor') cursor?: string,
    @Query('category') category?: string,
    @Query('city') city?: string,
    @Query('q') q?: string,
  ) {
    return { data: await this.directoryService.list({ cursor, category, city, q }) };
  }

  @UseGuards(OptionalJwtGuard)
  @Get('cities')
  async cities() {
    return { data: await this.directoryService.cities() };
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  async mine(@Req() req: any) {
    return { data: await this.directoryService.mine(req.user.id) };
  }

  @UseGuards(OptionalJwtGuard)
  @Get(':id')
  async getOne(@Param('id') id: string) {
    return { data: await this.directoryService.getOne(id) };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: CreateListingDto, @Req() req: any) {
    return { data: await this.directoryService.create(req.user.id, dto) };
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateListingDto, @Req() req: any) {
    return { data: await this.directoryService.update(id, req.user.id, req.user.isAdmin, dto) };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/verify')
  async verify(@Param('id') id: string, @Req() req: any) {
    return { data: await this.directoryService.verify(id, req.user.isAdmin) };
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    await this.directoryService.remove(id, req.user.id, req.user.isAdmin);
    return { data: { success: true } };
  }
}
