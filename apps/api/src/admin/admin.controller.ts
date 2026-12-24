import { Controller, Get, Post, Param, Body, UseGuards, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { IsString, MinLength } from 'class-validator';

class RejectDto { @IsString() @MinLength(5) note!: string; }

@Controller('api/v1/admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private svc: AdminService) {}

  @Get('stats')
  async stats() { return { data: await this.svc.getStats() }; }

  @Get('verification')
  async queue(@Query('status') status: 'PENDING' | 'ALL' = 'PENDING') {
    return { data: await this.svc.listVerificationQueue(status) };
  }

  @Post('verification/:userId/approve')
  async approve(@Param('userId') userId: string) {
    return { data: await this.svc.approveVerification(userId) };
  }

  @Post('verification/:userId/reject')
  async reject(@Param('userId') userId: string, @Body() body: RejectDto) {
    return { data: await this.svc.rejectVerification(userId, body.note) };
  }

  @Get('users')
  async users(@Query('page') page = '1', @Query('limit') limit = '50') {
    return { data: await this.svc.listAllUsers(+page, +limit) };
  }

  @Post('users/:userId/set-admin')
  async setAdmin(@Param('userId') userId: string, @Body() body: { isAdmin: boolean }) {
    return { data: await this.svc.setAdmin(userId, body.isAdmin) };
  }
}
