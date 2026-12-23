import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { UpdateProfileDto } from './dto/update-profile.dto';
import type { CreateExperienceDto, UpdateExperienceDto } from './dto/experience.dto';
import type { CreateEducationDto, UpdateEducationDto } from './dto/education.dto';
import type { CreateSkillDto } from './dto/skill.dto';
import type { FullProfile, ExperienceItem, EducationItem, SkillItem } from '@ss/shared';
import type { UserProfile } from '@ss/shared';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(id: string): Promise<FullProfile> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        experiences: { orderBy: [{ current: 'desc' }, { startYear: 'desc' }, { startMonth: 'desc' }] },
        educations: { orderBy: [{ current: 'desc' }, { startYear: 'desc' }] },
        skills: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!user) throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found' });
    return this.toFullProfile(user);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<UserProfile> {
    const user = await this.prisma.user.update({ where: { id: userId }, data: dto });
    return this.toUserProfile(user);
  }

  async updateAvatar(userId: string, avatarUrl: string): Promise<{ avatarUrl: string }> {
    await this.prisma.user.update({ where: { id: userId }, data: { avatarUrl } });
    return { avatarUrl };
  }

  // --- Experience ---
  async addExperience(userId: string, dto: CreateExperienceDto): Promise<ExperienceItem> {
    const exp = await this.prisma.experience.create({ data: { ...dto, userId } });
    return this.toExp(exp);
  }

  async updateExperience(userId: string, id: string, dto: UpdateExperienceDto): Promise<ExperienceItem> {
    const exp = await this.prisma.experience.findUnique({ where: { id } });
    if (!exp || exp.userId !== userId) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Experience not found' });
    const updated = await this.prisma.experience.update({ where: { id }, data: dto });
    return this.toExp(updated);
  }

  async deleteExperience(userId: string, id: string): Promise<void> {
    const exp = await this.prisma.experience.findUnique({ where: { id } });
    if (!exp || exp.userId !== userId) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Experience not found' });
    await this.prisma.experience.delete({ where: { id } });
  }

  // --- Education ---
  async addEducation(userId: string, dto: CreateEducationDto): Promise<EducationItem> {
    const edu = await this.prisma.education.create({ data: { ...dto, userId } });
    return this.toEdu(edu);
  }

  async updateEducation(userId: string, id: string, dto: UpdateEducationDto): Promise<EducationItem> {
    const edu = await this.prisma.education.findUnique({ where: { id } });
    if (!edu || edu.userId !== userId) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Education not found' });
    const updated = await this.prisma.education.update({ where: { id }, data: dto });
    return this.toEdu(updated);
  }

  async deleteEducation(userId: string, id: string): Promise<void> {
    const edu = await this.prisma.education.findUnique({ where: { id } });
    if (!edu || edu.userId !== userId) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Education not found' });
    await this.prisma.education.delete({ where: { id } });
  }

  // --- Skills ---
  async addSkill(userId: string, dto: CreateSkillDto): Promise<SkillItem> {
    const name = dto.name.trim();
    const existing = await this.prisma.skill.findUnique({ where: { userId_name: { userId, name } } });
    if (existing) throw new ConflictException({ code: 'SKILL_EXISTS', message: 'Skill already added' });
    const skill = await this.prisma.skill.create({ data: { name, userId } });
    return { id: skill.id, name: skill.name };
  }

  async deleteSkill(userId: string, id: string): Promise<void> {
    const skill = await this.prisma.skill.findUnique({ where: { id } });
    if (!skill || skill.userId !== userId) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Skill not found' });
    await this.prisma.skill.delete({ where: { id } });
  }

  // --- Mappers ---
  private toUserProfile(u: { id: string; email: string; firstName: string; lastName: string; headline: string | null; about: string | null; avatarUrl: string | null; createdAt: Date; verificationStatus?: string; villageOrigin?: string | null; districtOrigin?: string | null; stateOrigin?: string | null; currentCity?: string | null; isAdmin?: boolean }): UserProfile {
    return { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, headline: u.headline, about: u.about, avatarUrl: u.avatarUrl, createdAt: u.createdAt.toISOString(), verificationStatus: u.verificationStatus as UserProfile['verificationStatus'], villageOrigin: u.villageOrigin, districtOrigin: u.districtOrigin, stateOrigin: u.stateOrigin, currentCity: u.currentCity, isAdmin: u.isAdmin };
  }

  private toExp(e: { id: string; title: string; company: string; location: string | null; startMonth: number; startYear: number; endMonth: number | null; endYear: number | null; current: boolean; description: string | null }): ExperienceItem {
    return { id: e.id, title: e.title, company: e.company, location: e.location, startMonth: e.startMonth, startYear: e.startYear, endMonth: e.endMonth, endYear: e.endYear, current: e.current, description: e.description };
  }

  private toEdu(e: { id: string; school: string; degree: string | null; field: string | null; startYear: number; endYear: number | null; current: boolean; description: string | null }): EducationItem {
    return { id: e.id, school: e.school, degree: e.degree, field: e.field, startYear: e.startYear, endYear: e.endYear, current: e.current, description: e.description };
  }

  private toFullProfile(user: {
    id: string; email: string; firstName: string; lastName: string;
    headline: string | null; about: string | null; avatarUrl: string | null; createdAt: Date;
    verificationStatus?: string; villageOrigin?: string | null; districtOrigin?: string | null; stateOrigin?: string | null; currentCity?: string | null; isAdmin?: boolean;
    experiences: { id: string; title: string; company: string; location: string | null; startMonth: number; startYear: number; endMonth: number | null; endYear: number | null; current: boolean; description: string | null }[];
    educations: { id: string; school: string; degree: string | null; field: string | null; startYear: number; endYear: number | null; current: boolean; description: string | null }[];
    skills: { id: string; name: string }[];
  }): FullProfile {
    return {
      ...this.toUserProfile(user),
      experiences: user.experiences.map((e) => this.toExp(e)),
      educations: user.educations.map((e) => this.toEdu(e)),
      skills: user.skills.map((s): SkillItem => ({ id: s.id, name: s.name })),
    };
  }
}
