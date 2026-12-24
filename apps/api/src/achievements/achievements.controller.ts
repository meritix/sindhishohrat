import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AchievementsService } from './achievements.service';
import { CreateAchievementDto } from './dto/create-achievement.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../admin/guards/admin.guard';

const uploadOpts = {
  storage: diskStorage({
    destination: './uploads/achievements',
    filename: (_, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_: unknown, file: Express.Multer.File, cb: (err: null, accept: boolean) => void) => {
    cb(null, ['.pdf', '.jpg', '.jpeg', '.png'].includes(extname(file.originalname).toLowerCase()));
  },
};

@Controller('api/v1/achievements')
export class AchievementsController {
  constructor(private svc: AchievementsService) {}

  @Get()
  async list(
    @Query('examType') examType?: string,
    @Query('year') year?: string,
    @Query('cursor') cursor?: string,
  ) {
    const data = await this.svc.listVerified(examType, year ? +year : undefined, cursor);
    return { data };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('proof', uploadOpts))
  async submit(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateAchievementDto,
    @UploadedFile() proof?: Express.Multer.File,
  ) {
    const proofUrl = proof ? `/uploads/achievements/${proof.filename}` : undefined;
    return { data: await this.svc.submit(req.user.id, dto, proofUrl) };
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  async mine(@Request() req: { user: { id: string } }) {
    return { data: await this.svc.listMine(req.user.id) };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    await this.svc.delete(req.user.id, id);
    return { data: { success: true } };
  }

  // Admin routes
  @Get('admin/queue')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async adminQueue() {
    return { data: await this.svc.adminQueue() };
  }

  @Post('admin/:id/approve')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async adminApprove(@Param('id') id: string) {
    return { data: await this.svc.adminApprove(id) };
  }

  @Post('admin/:id/reject')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async adminReject(@Param('id') id: string, @Body() body: { note: string }) {
    return { data: await this.svc.adminReject(id, body.note) };
  }
}
