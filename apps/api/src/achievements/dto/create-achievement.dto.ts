import { IsString, IsEnum, IsInt, IsOptional, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export enum ExamTypeDto {
  UPSC = 'UPSC', NEET = 'NEET', JEE_MAINS = 'JEE_MAINS', JEE_ADVANCED = 'JEE_ADVANCED',
  CA = 'CA', CLAT = 'CLAT', GATE = 'GATE', NDA = 'NDA', SSC = 'SSC', BANKING = 'BANKING', OTHER = 'OTHER',
}

export class CreateAchievementDto {
  @IsEnum(ExamTypeDto) examType!: ExamTypeDto;
  @IsOptional() @IsString() examName?: string;
  @IsOptional() @Type(() => Number) @IsInt() rank?: number;
  @Type(() => Number) @IsInt() @Min(1950) @Max(2100) year!: number;
  @IsOptional() @IsString() description?: string;
}
