import { IsString, IsOptional, IsBoolean, IsDateString, IsUrl, IsInt, MinLength, MaxLength, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateEventDto {
  @IsString() @MinLength(3) @MaxLength(150)
  title!: string;

  @IsString() @MinLength(10)
  description!: string;

  @IsDateString()
  date!: string;

  @IsDateString() @IsOptional()
  endDate?: string;

  @IsString() @MinLength(2) @MaxLength(150)
  location!: string;

  @IsBoolean() @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  isOnline?: boolean;

  @IsUrl() @IsOptional()
  eventUrl?: string;

  @IsString() @IsOptional() @MaxLength(80)
  category?: string;

  @IsInt() @Min(1) @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : undefined)
  maxAttendees?: number;
}
