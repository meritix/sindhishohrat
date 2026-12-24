import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/book.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

const bookImageStorage = {
  storage: diskStorage({
    destination: './uploads/books',
    filename: (_, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_: unknown, file: Express.Multer.File, cb: (err: null, ok: boolean) => void) =>
    cb(null, ['.jpg', '.jpeg', '.png', '.webp'].includes(extname(file.originalname).toLowerCase())),
};

@Controller('api/v1/books')
export class BooksController {
  constructor(private svc: BooksService) {}

  @Get()
  async list(@Query('subject') subject?: string, @Query('condition') condition?: string, @Query('cursor') cursor?: string, @Query('free') free?: string) {
    return { data: await this.svc.list({ subject, condition, cursor, freeOnly: free === 'true' }) };
  }

  @Get('search')
  async search(@Query('q') q: string) {
    return { data: await this.svc.search(q ?? '') };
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
  @UseInterceptors(FileInterceptor('image', bookImageStorage))
  async create(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateBookDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    const imageUrl = image ? `/uploads/books/${image.filename}` : undefined;
    return { data: await this.svc.create(req.user.id, dto, imageUrl) };
  }

  @Post(':id/sold')
  @UseGuards(JwtAuthGuard)
  async markSold(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return { data: await this.svc.markSold(req.user.id, id) };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    await this.svc.delete(req.user.id, id);
    return { data: { success: true } };
  }
}
