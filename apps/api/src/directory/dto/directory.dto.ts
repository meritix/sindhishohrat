import { IsString, IsEnum, IsOptional, IsBoolean, MinLength, MaxLength, IsEmail, IsUrl } from 'class-validator';
import { DirectoryCategory } from '@prisma/client';

export { DirectoryCategory };

export class CreateListingDto {
  @IsString() @MinLength(2) @MaxLength(150)
  name!: string;

  @IsString() @IsOptional() @MaxLength(1000)
  description?: string;

  @IsEnum(DirectoryCategory)
  category!: DirectoryCategory;

  @IsString() @IsOptional()
  phone?: string;

  @IsEmail() @IsOptional()
  email?: string;

  @IsUrl() @IsOptional()
  website?: string;

  @IsString() @IsOptional()
  address?: string;

  @IsString() @MinLength(2)
  city!: string;

  @IsString() @IsOptional()
  state?: string;

  @IsString() @IsOptional()
  country?: string;

  @IsUrl() @IsOptional()
  logoUrl?: string;

  @IsUrl() @IsOptional()
  coverUrl?: string;

  @IsString() @IsOptional()
  tags?: string;
}

export class UpdateListingDto {
  @IsString() @IsOptional() @MinLength(2) @MaxLength(150)
  name?: string;

  @IsString() @IsOptional() @MaxLength(1000)
  description?: string;

  @IsEnum(DirectoryCategory) @IsOptional()
  category?: DirectoryCategory;

  @IsString() @IsOptional()
  phone?: string;

  @IsEmail() @IsOptional()
  email?: string;

  @IsUrl() @IsOptional()
  website?: string;

  @IsString() @IsOptional()
  address?: string;

  @IsString() @IsOptional()
  city?: string;

  @IsString() @IsOptional()
  state?: string;

  @IsString() @IsOptional()
  country?: string;

  @IsUrl() @IsOptional()
  logoUrl?: string;

  @IsUrl() @IsOptional()
  coverUrl?: string;

  @IsString() @IsOptional()
  tags?: string;
}
