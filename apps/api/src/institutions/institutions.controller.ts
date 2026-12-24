import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { InstitutionsService } from './institutions.service';
import { CreateInstitutionDto } from './dto/institution.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../admin/guards/admin.guard';

const logoStorage = {
  storage: diskStorage({
    destination: './uploads/institutions',
    filename: (_, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_: unknown, file: Express.Multer.File, cb: (err: null, ok: boolean) => void) =>
    cb(null, ['.jpg', '.jpeg', '.png', '.webp'].includes(extname(file.originalname).toLowerCase())),
};

@Controller('api/v1/institutions')
export class InstitutionsController {
  constructor(private svc: InstitutionsService) {}

  @Get()
  async list(
    @Query('type') type?: string,
    @Query('city') city?: string,
    @Query('state') state?: string,
    @Query('cursor') cursor?: string,
  ) {
    return { data: await this.svc.list(type, city, state, cursor) };
  }

  @Get('search')
  async search(@Query('q') q: string) {
    return { data: await this.svc.search(q ?? '') };
  }

  @Get('admin/pending')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async adminList() {
    return { data: await this.svc.adminList() };
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return { data: await this.svc.getOne(id) };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('logo', logoStorage))
  async create(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateInstitutionDto,
    @UploadedFile() logo?: Express.Multer.File,
  ) {
    const logoUrl = logo ? `/uploads/institutions/${logo.filename}` : undefined;
    return { data: await this.svc.create(req.user.id, dto, logoUrl) };
  }

  @Post(':id/verify')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async adminVerify(@Param('id') id: string, @Body() body: { isVerified: boolean }) {
    return { data: await this.svc.adminVerify(id, body.isVerified) };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(
    @Request() req: { user: { id: string; isAdmin?: boolean } },
    @Param('id') id: string,
  ) {
    await this.svc.delete(req.user.id, id, req.user.isAdmin ?? false);
    return { data: { success: true } };
  }
}
