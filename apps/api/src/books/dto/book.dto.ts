import { IsString, IsEnum, IsOptional, IsInt, Min, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

export enum BookConditionDto { NEW = 'NEW', LIKE_NEW = 'LIKE_NEW', GOOD = 'GOOD', FAIR = 'FAIR' }

export class CreateBookDto {
  @IsString() @MinLength(2) title!: string;
  @IsOptional() @IsString() author?: string;
  @IsOptional() @IsString() subject?: string;
  @IsOptional() @IsEnum(BookConditionDto) condition?: BookConditionDto;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) price?: number;
  @IsOptional() @IsString() sellerNote?: string;
}
