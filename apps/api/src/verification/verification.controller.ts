import { Controller, Post, Get, Body, UseGuards, Request, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { VerificationService } from './verification.service';
import { SubmitVerificationDto } from './dto/submit-verification.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('api/v1/verification')
@UseGuards(JwtAuthGuard)
export class VerificationController {
  constructor(private svc: VerificationService) {}

  @Post('submit')
  @UseInterceptors(FileInterceptor('doc', {
    storage: diskStorage({
      destination: './uploads/verification',
      filename: (_, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`),
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_, file, cb) => {
      const allowed = ['.pdf', '.jpg', '.jpeg', '.png'];
      cb(null, allowed.includes(extname(file.originalname).toLowerCase()));
    },
  }))
  async submit(
    @Request() req: { user: { id: string } },
    @Body() dto: SubmitVerificationDto,
    @UploadedFile() doc?: Express.Multer.File,
  ) {
    const docUrl = doc ? `/uploads/verification/${doc.filename}` : undefined;
    const data = await this.svc.submit(req.user.id, dto, docUrl);
    return { data };
  }

  @Get('status')
  async status(@Request() req: { user: { id: string } }) {
    const data = await this.svc.getStatus(req.user.id);
    return { data };
  }
}
