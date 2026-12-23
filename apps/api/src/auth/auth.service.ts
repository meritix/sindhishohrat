import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import type { SignupDto } from './dto/signup.dto';
import type { LoginDto } from './dto/login.dto';
import type { UserProfile, AuthTokens } from '@ss/shared';

const ACCESS_TTL = 60 * 15;        // 15 minutes (seconds)
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (ms)

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async signup(dto: SignupDto): Promise<AuthTokens> {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException({ code: 'EMAIL_TAKEN', message: 'Email already in use' });

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { email: dto.email, passwordHash, firstName: dto.firstName, lastName: dto.lastName },
    });

    return this.issueTokens(user.id, user.email, this.toProfile(user));
  }

  async login(dto: LoginDto): Promise<AuthTokens> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' });

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' });

    return this.issueTokens(user.id, user.email, this.toProfile(user));
  }

  async refresh(rawToken: string): Promise<{ accessToken: string }> {
    const hash = this.hashToken(rawToken);
    const stored = await this.prisma.refreshToken.findUnique({ where: { token: hash } });

    if (!stored || stored.expiresAt < new Date()) {
      if (stored) await this.prisma.refreshToken.delete({ where: { token: hash } });
      throw new UnauthorizedException({ code: 'INVALID_REFRESH_TOKEN', message: 'Refresh token invalid or expired' });
    }

    const accessToken = this.jwt.sign(
      { sub: stored.userId },
      { secret: process.env['JWT_ACCESS_SECRET'], expiresIn: ACCESS_TTL },
    );
    return { accessToken };
  }

  async logout(rawToken: string): Promise<void> {
    const hash = this.hashToken(rawToken);
    await this.prisma.refreshToken.deleteMany({ where: { token: hash } });
  }

  async getMe(userId: string): Promise<UserProfile> {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return this.toProfile(user);
  }

  private async issueTokens(userId: string, email: string, profile: UserProfile): Promise<AuthTokens> {
    const accessToken = this.jwt.sign(
      { sub: userId, email },
      { secret: process.env['JWT_ACCESS_SECRET'], expiresIn: ACCESS_TTL },
    );
    const rawRefresh = crypto.randomBytes(40).toString('hex');
    await this.prisma.refreshToken.create({
      data: {
        token: this.hashToken(rawRefresh),
        userId,
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      },
    });
    return { accessToken, refreshToken: rawRefresh, user: profile };
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private toProfile(user: {
    id: string; email: string; firstName: string; lastName: string;
    headline: string | null; about: string | null; avatarUrl: string | null; createdAt: Date;
  }): UserProfile {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      headline: user.headline,
      about: user.about,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
