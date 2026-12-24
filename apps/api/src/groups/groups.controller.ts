import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request, UseInterceptors, UploadedFile, Optional } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { GroupsService } from './groups.service';
import { CreateGroupDto, CreateGroupPostDto } from './dto/group.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

type AuthReq = { user?: { id: string } };

const coverStorage = {
  storage: diskStorage({
    destination: './uploads/groups',
    filename: (_, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`),
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_: unknown, file: Express.Multer.File, cb: (err: null, ok: boolean) => void) =>
    cb(null, ['.jpg', '.jpeg', '.png', '.webp'].includes(extname(file.originalname).toLowerCase())),
};

@Controller('api/v1/groups')
export class GroupsController {
  constructor(private svc: GroupsService) {}

  @Get()
  async list(@Query('type') type?: string, @Query('cursor') cursor?: string) {
    return { data: await this.svc.list(type, cursor) };
  }

  @Get('search')
  async search(@Query('q') q: string) {
    return { data: await this.svc.search(q ?? '') };
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  async mine(@Request() req: { user: { id: string } }) {
    return { data: await this.svc.myGroups(req.user.id) };
  }

  @Get(':id')
  async getOne(@Request() req: AuthReq, @Param('id') id: string) {
    return { data: await this.svc.getOne(id, req.user?.id) };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('cover', coverStorage))
  async create(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateGroupDto,
    @UploadedFile() cover?: Express.Multer.File,
  ) {
    const coverUrl = cover ? `/uploads/groups/${cover.filename}` : undefined;
    return { data: await this.svc.create(req.user.id, dto, coverUrl) };
  }

  @Post(':id/join')
  @UseGuards(JwtAuthGuard)
  async join(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return { data: await this.svc.join(req.user.id, id) };
  }

  @Delete(':id/leave')
  @UseGuards(JwtAuthGuard)
  async leave(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    await this.svc.leave(req.user.id, id);
    return { data: { success: true } };
  }

  // Posts
  @Get(':id/posts')
  async getPosts(@Request() req: AuthReq, @Param('id') id: string, @Query('cursor') cursor?: string) {
    return { data: await this.svc.getPosts(id, req.user?.id, cursor) };
  }

  @Post(':id/posts')
  @UseGuards(JwtAuthGuard)
  async createPost(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: CreateGroupPostDto,
  ) {
    return { data: await this.svc.createPost(req.user.id, id, dto) };
  }

  @Delete(':groupId/posts/:postId')
  @UseGuards(JwtAuthGuard)
  async deletePost(@Request() req: { user: { id: string } }, @Param('postId') postId: string) {
    await this.svc.deletePost(req.user.id, postId);
    return { data: { success: true } };
  }
}
