import { IsString, IsEnum, IsOptional, IsInt, IsEmail, IsUrl, MinLength, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export enum InstitutionTypeDto {
  HOSTEL = 'HOSTEL', SCHOOL = 'SCHOOL', COLLEGE = 'COLLEGE', COACHING = 'COACHING',
  NGO = 'NGO', TEMPLE = 'TEMPLE', BUSINESS = 'BUSINESS', OTHER = 'OTHER',
}

export class CreateInstitutionDto {
  @IsString() @MinLength(2) name!: string;
  @IsEnum(InstitutionTypeDto) type!: InstitutionTypeDto;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() address?: string;
  @IsString() @MinLength(2) city!: string;
  @IsString() @MinLength(2) state!: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsUrl() website?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1800) @Max(2100) foundedYear?: number;
}
