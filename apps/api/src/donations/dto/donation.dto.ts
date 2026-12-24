import { IsString, IsOptional, IsInt, Min, IsBoolean, IsDateString, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCampaignDto {
  @IsString() @MinLength(5) title!: string;
  @IsString() @MinLength(20) description!: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) goalAmount?: number;
  @IsOptional() @IsDateString() endDate?: string;
}

export class CreateDonationDto {
  @Type(() => Number) @IsInt() @Min(1) amount!: number;
  @IsOptional() @IsString() message?: string;
  @IsOptional() @IsBoolean() isAnonymous?: boolean;
}
