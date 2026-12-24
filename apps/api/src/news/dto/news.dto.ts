import { IsString, IsEnum, IsOptional, IsBoolean, MinLength, MaxLength } from 'class-validator';
import { NewsCategory } from '@prisma/client';

export { NewsCategory };

export class CreateNewsDto {
  @IsString() @MinLength(5) @MaxLength(200)
  title!: string;

  @IsString() @MinLength(10)
  body!: string;

  @IsString() @IsOptional()
  excerpt?: string;

  @IsEnum(NewsCategory) @IsOptional()
  category?: NewsCategory;

  @IsString() @IsOptional()
  coverImageUrl?: string;

  @IsBoolean() @IsOptional()
  isPinned?: boolean;
}
