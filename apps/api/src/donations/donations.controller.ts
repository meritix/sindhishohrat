import { Controller, Get, Post, Body, Param, Query, UseGuards, Request, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { DonationsService } from './donations.service';
import { CreateCampaignDto, CreateDonationDto } from './dto/donation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

const campaignImageStorage = {
  storage: diskStorage({
    destination: './uploads/campaigns',
    filename: (_, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_: unknown, file: Express.Multer.File, cb: (err: null, ok: boolean) => void) =>
    cb(null, ['.jpg', '.jpeg', '.png', '.webp'].includes(extname(file.originalname).toLowerCase())),
};

@Controller('api/v1/campaigns')
export class DonationsController {
  constructor(private svc: DonationsService) {}

  @Get()
  async list(@Query('cursor') cursor?: string) {
    return { data: await this.svc.list(cursor) };
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  async mine(@Request() req: { user: { id: string } }) {
    return { data: await this.svc.mine(req.user.id) };
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return { data: await this.svc.getOne(id) };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('image', campaignImageStorage))
  async create(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateCampaignDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    const imageUrl = image ? `/uploads/campaigns/${image.filename}` : undefined;
    return { data: await this.svc.create(req.user.id, dto, imageUrl) };
  }

  @Post(':id/donate')
  @UseGuards(JwtAuthGuard)
  async donate(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: CreateDonationDto,
  ) {
    return { data: await this.svc.donate(req.user.id, id, dto) };
  }

  @Post(':id/complete')
  @UseGuards(JwtAuthGuard)
  async complete(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return { data: await this.svc.updateStatus(req.user.id, id, 'COMPLETED') };
  }

  @Post(':id/cancel')
  @UseGuards(JwtAuthGuard)
  async cancel(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return { data: await this.svc.updateStatus(req.user.id, id, 'CANCELLED') };
  }
}
