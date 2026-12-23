import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { PostsService } from './posts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreatePostDto } from './dto/create-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';

interface AuthedRequest extends Request {
  user: { id: string; email: string };
}

@Controller('api/v1/posts')
@UseGuards(JwtAuthGuard)
export class PostsController {
  constructor(private posts: PostsService) {}

  @Post()
  async create(@Request() req: AuthedRequest, @Body() dto: CreatePostDto) {
    const data = await this.posts.createPost(req.user.id, dto);
    return { data };
  }

  @Get('feed')
  async feed(@Request() req: AuthedRequest, @Query('cursor') cursor?: string, @Query('limit') limit?: string) {
    const data = await this.posts.getFeed(req.user.id, cursor, limit ? parseInt(limit, 10) : 10);
    return { data };
  }

  @Get(':id/comments')
  async comments(@Param('id') id: string) {
    const data = await this.posts.getComments(id);
    return { data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePost(@Request() req: AuthedRequest, @Param('id') id: string) {
    await this.posts.deletePost(req.user.id, id);
  }

  @Post(':id/like')
  @HttpCode(HttpStatus.OK)
  async like(@Request() req: AuthedRequest, @Param('id') id: string) {
    const data = await this.posts.toggleLike(req.user.id, id);
    return { data };
  }

  @Post(':id/comments')
  async addComment(@Request() req: AuthedRequest, @Param('id') id: string, @Body() dto: CreateCommentDto) {
    const data = await this.posts.addComment(req.user.id, id, dto);
    return { data };
  }

  @Delete(':id/comments/:commentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteComment(@Request() req: AuthedRequest, @Param('id') id: string, @Param('commentId') commentId: string) {
    await this.posts.deleteComment(req.user.id, id, commentId);
  }
}
