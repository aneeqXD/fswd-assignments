import { IsString, MaxLength, MinLength } from 'class-validator';

export class DemoRequestDto {
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  name: string;

  @IsString()
  @MinLength(5)
  @MaxLength(240)
  message: string;
}
