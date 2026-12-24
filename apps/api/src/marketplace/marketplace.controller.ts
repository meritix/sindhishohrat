import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Req } from '@nestjs/common';
import { MarketplaceService } from './marketplace.service';
import { CreateListingDto, UpdateListingDto } from './dto/marketplace.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtGuard } from '../auth/guards/optional-jwt.guard';

@Controller('api/v1/marketplace')
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @UseGuards(OptionalJwtGuard)
  @Get()
  async list(
    @Query('cursor') cursor?: string,
    @Query('category') category?: string,
    @Query('type') type?: string,
    @Query('city') city?: string,
    @Query('q') q?: string,
    @Query('status') status?: string,
  ) {
    return { data: await this.marketplaceService.list({ cursor, category, type, city, q, status }) };
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  async mine(@Req() req: any) {
    return { data: await this.marketplaceService.mine(req.user.id) };
  }

  @UseGuards(OptionalJwtGuard)
  @Get(':id')
  async getOne(@Param('id') id: string) {
    return { data: await this.marketplaceService.getOne(id) };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: CreateListingDto, @Req() req: any) {
    return { data: await this.marketplaceService.create(req.user.id, dto) };
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateListingDto, @Req() req: any) {
    return { data: await this.marketplaceService.update(id, req.user.id, req.user.isAdmin, dto) };
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    await this.marketplaceService.remove(id, req.user.id, req.user.isAdmin);
    return { data: { success: true } };
  }
}
