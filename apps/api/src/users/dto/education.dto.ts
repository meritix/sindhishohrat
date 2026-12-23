import { IsString, IsInt, IsBoolean, IsOptional, Min } from 'class-validator';

export class CreateEducationDto {
  @IsString() school!: string;
  @IsOptional() @IsString() degree?: string;
  @IsOptional() @IsString() field?: string;
  @IsInt() @Min(1900) startYear!: number;
  @IsOptional() @IsInt() @Min(1900) endYear?: number;
  @IsBoolean() current!: boolean;
  @IsOptional() @IsString() description?: string;
}

export class UpdateEducationDto {
  @IsOptional() @IsString() school?: string;
  @IsOptional() @IsString() degree?: string;
  @IsOptional() @IsString() field?: string;
  @IsOptional() @IsInt() @Min(1900) startYear?: number;
  @IsOptional() @IsInt() @Min(1900) endYear?: number;
  @IsOptional() @IsBoolean() current?: boolean;
  @IsOptional() @IsString() description?: string;
}
