import { IsString, IsOptional, IsBoolean, IsEnum, IsUrl, MinLength, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export enum JobTypeDto {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  CONTRACT = 'CONTRACT',
  INTERNSHIP = 'INTERNSHIP',
  FREELANCE = 'FREELANCE',
}

export class CreateJobDto {
  @IsString() @MinLength(3) @MaxLength(120)
  title!: string;

  @IsString() @MinLength(2) @MaxLength(100)
  company!: string;

  @IsString() @MinLength(10)
  description!: string;

  @IsString() @MinLength(2) @MaxLength(100)
  location!: string;

  @IsEnum(JobTypeDto) @IsOptional()
  type?: JobTypeDto;

  @IsString() @IsOptional() @MaxLength(80)
  category?: string;

  @IsString() @IsOptional() @MaxLength(80)
  salary?: string;

  @IsUrl() @IsOptional()
  applyUrl?: string;

  @IsBoolean() @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  isRemote?: boolean;
}
