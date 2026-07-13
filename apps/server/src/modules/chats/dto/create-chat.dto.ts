import { IsString, IsBoolean, IsOptional, IsArray } from 'class-validator';

export class CreateChatDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsBoolean()
  @IsOptional()
  isGroup?: boolean;

  @IsArray()
  @IsString({ each: true })
  memberIds: string[];
}
