import { IsString, IsOptional, MinLength } from 'class-validator';

export class SubmitVerificationDto {
  @IsString() @MinLength(2) villageOrigin!: string;
  @IsString() @MinLength(2) districtOrigin!: string;
  @IsString() @MinLength(2) stateOrigin!: string;
  @IsString() @MinLength(2) currentCity!: string;
  @IsOptional() @IsString() panchayatName?: string;
}
