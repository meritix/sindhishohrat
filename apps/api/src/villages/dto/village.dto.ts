import { IsString, IsOptional, IsInt, MinLength, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateVillageDto {
  @IsString() @MinLength(2) name!: string;
  @IsString() @MinLength(2) district!: string;
  @IsString() @MinLength(2) state!: string;
  @IsOptional() @IsString() panchayatRef?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) population?: number;
  @IsOptional() @IsString() description?: string;
}

export class LinkVillageDto {
  @IsString() villageId!: string;
}
