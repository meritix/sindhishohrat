import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { SearchService } from './search.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface AuthedRequest extends Request {
  user: { id: string; email: string };
}

@Controller('api/v1/search')
@UseGuards(JwtAuthGuard)
export class SearchController {
  constructor(private search: SearchService) {}

  @Get('people')
  async people(
    @Request() req: AuthedRequest,
    @Query('q') q: string,
    @Query('limit') limit?: string,
  ) {
    const data = await this.search.people(q ?? '', limit ? parseInt(limit, 10) : 20);
    return { data };
  }

  @Get('posts')
  async posts(
    @Request() req: AuthedRequest,
    @Query('q') q: string,
    @Query('limit') limit?: string,
  ) {
    const data = await this.search.posts(req.user.id, q ?? '', limit ? parseInt(limit, 10) : 20);
    return { data };
  }
}
