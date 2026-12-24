import { IsString, IsEnum, IsBoolean, IsOptional, MinLength } from 'class-validator';

export enum GroupTypeDto {
  VILLAGE = 'VILLAGE', EXAM = 'EXAM', CITY = 'CITY', PROFESSION = 'PROFESSION', GENERAL = 'GENERAL',
}

export class CreateGroupDto {
  @IsString() @MinLength(3) name!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(GroupTypeDto) type?: GroupTypeDto;
  @IsOptional() @IsBoolean() isPrivate?: boolean;
}

export class CreateGroupPostDto {
  @IsString() @MinLength(1) content!: string;
}
