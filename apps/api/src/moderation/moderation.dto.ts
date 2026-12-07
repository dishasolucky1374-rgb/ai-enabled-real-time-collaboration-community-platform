import { IsString, Length } from 'class-validator';

export class SuggestModerationDto {
  @IsString()
  @Length(1, 20000)
  content!: string;
}
