import { IsString, IsInt, IsBoolean, IsOptional, Min, Max } from 'class-validator';

export class CreateExperienceDto {
  @IsString() title!: string;
  @IsString() company!: string;
  @IsOptional() @IsString() location?: string;
  @IsInt() @Min(1) @Max(12) startMonth!: number;
  @IsInt() @Min(1900) startYear!: number;
  @IsOptional() @IsInt() @Min(1) @Max(12) endMonth?: number;
  @IsOptional() @IsInt() @Min(1900) endYear?: number;
  @IsBoolean() current!: boolean;
  @IsOptional() @IsString() description?: string;
}

export class UpdateExperienceDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() company?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsInt() @Min(1) @Max(12) startMonth?: number;
  @IsOptional() @IsInt() @Min(1900) startYear?: number;
  @IsOptional() @IsInt() @Min(1) @Max(12) endMonth?: number;
  @IsOptional() @IsInt() @Min(1900) endYear?: number;
  @IsOptional() @IsBoolean() current?: boolean;
  @IsOptional() @IsString() description?: string;
}
