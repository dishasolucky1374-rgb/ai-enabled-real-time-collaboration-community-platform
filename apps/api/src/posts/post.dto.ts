import { IsString, Length } from 'class-validator';

export class CreatePostDto {
  @IsString()
  @Length(1, 180)
  title!: string;

  @IsString()
  @Length(1, 20000)
  content!: string;
}
