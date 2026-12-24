import { IsString, IsBoolean, IsInt, IsOptional, IsArray, ArrayMinSize, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class UpsertMentorProfileDto {
  @IsArray() @ArrayMinSize(1) @IsString({ each: true }) subjects!: string[];
  @IsOptional() @IsString() bio?: string;
  @IsOptional() @IsString() availability?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(20) maxMentees?: number;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class SendMentorRequestDto {
  @IsString() mentorId!: string;
  @IsString() message!: string;
}

export class UpdateRequestStatusDto {
  @IsString() status!: 'ACCEPTED' | 'REJECTED' | 'ENDED';
}
