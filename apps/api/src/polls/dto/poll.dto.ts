import { IsString, IsEnum, IsOptional, IsBoolean, IsArray, MinLength, MaxLength, ArrayMinSize, ArrayMaxSize, IsDateString } from 'class-validator';
import { PollCategory } from '@prisma/client';

export { PollCategory };

export class CreatePollDto {
  @IsString() @MinLength(5) @MaxLength(300)
  question!: string;

  @IsString() @IsOptional()
  description?: string;

  @IsEnum(PollCategory) @IsOptional()
  category?: PollCategory;

  @IsBoolean() @IsOptional()
  isMultiple?: boolean;

  @IsDateString() @IsOptional()
  endsAt?: string;

  @IsArray() @ArrayMinSize(2) @ArrayMaxSize(10)
  @IsString({ each: true })
  options!: string[];
}

export class VoteDto {
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(10)
  @IsString({ each: true })
  optionIds!: string[];
}
