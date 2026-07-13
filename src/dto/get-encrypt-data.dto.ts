import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class GetEncryptDataDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  payload: string = '';
}
