import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { MentorsService } from './mentors.service';
import { UpsertMentorProfileDto, SendMentorRequestDto, UpdateRequestStatusDto } from './dto/mentor.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('api/v1/mentors')
export class MentorsController {
  constructor(private svc: MentorsService) {}

  @Get()
  async list(@Query('subject') subject?: string, @Query('cursor') cursor?: string) {
    return { data: await this.svc.listMentors(subject, cursor) };
  }

  @Get('me/profile')
  @UseGuards(JwtAuthGuard)
  async myProfile(@Request() req: { user: { id: string } }) {
    return { data: await this.svc.getProfile(req.user.id).catch(() => null) };
  }

  @Get('me/incoming')
  @UseGuards(JwtAuthGuard)
  async incoming(@Request() req: { user: { id: string } }) {
    return { data: await this.svc.myIncomingRequests(req.user.id) };
  }

  @Get('me/outgoing')
  @UseGuards(JwtAuthGuard)
  async outgoing(@Request() req: { user: { id: string } }) {
    return { data: await this.svc.myOutgoingRequests(req.user.id) };
  }

  @Get('status/:mentorId')
  @UseGuards(JwtAuthGuard)
  async status(@Request() req: { user: { id: string } }, @Param('mentorId') mentorId: string) {
    return { data: await this.svc.requestStatus(req.user.id, mentorId) };
  }

  @Get(':userId')
  async getProfile(@Param('userId') userId: string) {
    return { data: await this.svc.getProfile(userId) };
  }

  @Put('me/profile')
  @UseGuards(JwtAuthGuard)
  async upsert(@Request() req: { user: { id: string } }, @Body() dto: UpsertMentorProfileDto) {
    return { data: await this.svc.upsertProfile(req.user.id, dto) };
  }

  @Delete('me/profile')
  @UseGuards(JwtAuthGuard)
  async deleteProfile(@Request() req: { user: { id: string } }) {
    await this.svc.deleteProfile(req.user.id);
    return { data: { success: true } };
  }

  @Post('requests')
  @UseGuards(JwtAuthGuard)
  async sendRequest(@Request() req: { user: { id: string } }, @Body() dto: SendMentorRequestDto) {
    return { data: await this.svc.sendRequest(req.user.id, dto) };
  }

  @Put('requests/:id')
  @UseGuards(JwtAuthGuard)
  async updateRequest(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() body: UpdateRequestStatusDto,
  ) {
    return { data: await this.svc.updateRequest(req.user.id, id, body.status) };
  }
}
