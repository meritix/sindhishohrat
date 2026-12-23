import {
  Controller, Get, Patch, Post, Delete, Body, Param, UseGuards,
  Request, UseInterceptors, UploadedFile, HttpCode, HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { mkdirSync } from 'fs';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateExperienceDto, UpdateExperienceDto } from './dto/experience.dto';
import { CreateEducationDto, UpdateEducationDto } from './dto/education.dto';
import { CreateSkillDto } from './dto/skill.dto';

interface AuthedRequest extends Request {
  user: { id: string; email: string };
}

const avatarStorage = diskStorage({
  destination: (_req, _file, cb) => {
    const dir = join(process.cwd(), 'uploads', 'avatars');
    mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const user = (req as unknown as AuthedRequest).user;
    cb(null, `${user.id}-${Date.now()}${extname(file.originalname)}`);
  },
});

@Controller('api/v1/users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get(':id')
  async getProfile(@Param('id') id: string) {
    const data = await this.users.getProfile(id);
    return { data };
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  async updateProfile(@Request() req: AuthedRequest, @Body() dto: UpdateProfileDto) {
    const data = await this.users.updateProfile(req.user.id, dto);
    return { data };
  }

  @Post('me/avatar')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('avatar', { storage: avatarStorage, limits: { fileSize: 5 * 1024 * 1024 } }))
  async uploadAvatar(@Request() req: AuthedRequest, @UploadedFile() file: Express.Multer.File) {
    const avatarUrl = `/uploads/avatars/${file.filename}`;
    const data = await this.users.updateAvatar(req.user.id, avatarUrl);
    return { data };
  }

  // --- Experience ---
  @Post('me/experience')
  @UseGuards(JwtAuthGuard)
  async addExperience(@Request() req: AuthedRequest, @Body() dto: CreateExperienceDto) {
    const data = await this.users.addExperience(req.user.id, dto);
    return { data };
  }

  @Patch('me/experience/:id')
  @UseGuards(JwtAuthGuard)
  async updateExperience(@Request() req: AuthedRequest, @Param('id') id: string, @Body() dto: UpdateExperienceDto) {
    const data = await this.users.updateExperience(req.user.id, id, dto);
    return { data };
  }

  @Delete('me/experience/:id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteExperience(@Request() req: AuthedRequest, @Param('id') id: string) {
    await this.users.deleteExperience(req.user.id, id);
  }

  // --- Education ---
  @Post('me/education')
  @UseGuards(JwtAuthGuard)
  async addEducation(@Request() req: AuthedRequest, @Body() dto: CreateEducationDto) {
    const data = await this.users.addEducation(req.user.id, dto);
    return { data };
  }

  @Patch('me/education/:id')
  @UseGuards(JwtAuthGuard)
  async updateEducation(@Request() req: AuthedRequest, @Param('id') id: string, @Body() dto: UpdateEducationDto) {
    const data = await this.users.updateEducation(req.user.id, id, dto);
    return { data };
  }

  @Delete('me/education/:id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteEducation(@Request() req: AuthedRequest, @Param('id') id: string) {
    await this.users.deleteEducation(req.user.id, id);
  }

  // --- Skills ---
  @Post('me/skills')
  @UseGuards(JwtAuthGuard)
  async addSkill(@Request() req: AuthedRequest, @Body() dto: CreateSkillDto) {
    const data = await this.users.addSkill(req.user.id, dto);
    return { data };
  }

  @Delete('me/skills/:id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteSkill(@Request() req: AuthedRequest, @Param('id') id: string) {
    await this.users.deleteSkill(req.user.id, id);
  }
}
