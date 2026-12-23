import { IsString } from 'class-validator';

export class SendConnectionDto {
  @IsString()
  receiverId!: string;
}
