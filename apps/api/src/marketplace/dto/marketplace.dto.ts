import { IsString, IsEnum, IsOptional, IsNumber, MinLength, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ListingType, ListingCondition, ListingStatus, MarketCategory } from '@prisma/client';

export { ListingType, ListingCondition, ListingStatus, MarketCategory };

export class CreateListingDto {
  @IsString() @MinLength(3) @MaxLength(150)
  title!: string;

  @IsString() @MinLength(10) @MaxLength(2000)
  description!: string;

  @IsEnum(ListingType) @IsOptional()
  type?: ListingType;

  @IsEnum(MarketCategory) @IsOptional()
  category?: MarketCategory;

  @IsEnum(ListingCondition) @IsOptional()
  condition?: ListingCondition;

  @IsNumber() @Min(0) @IsOptional()
  @Type(() => Number)
  price?: number;

  @IsString() @IsOptional()
  currency?: string;

  @IsString() @IsOptional()
  images?: string;

  @IsString() @MinLength(2)
  city!: string;

  @IsString() @IsOptional()
  state?: string;

  @IsString() @IsOptional()
  phone?: string;
}

export class UpdateListingDto {
  @IsEnum(ListingStatus) @IsOptional()
  status?: ListingStatus;

  @IsString() @IsOptional() @MinLength(3) @MaxLength(150)
  title?: string;

  @IsString() @IsOptional() @MinLength(10) @MaxLength(2000)
  description?: string;

  @IsNumber() @Min(0) @IsOptional()
  @Type(() => Number)
  price?: number;

  @IsString() @IsOptional()
  images?: string;

  @IsString() @IsOptional()
  phone?: string;
}
