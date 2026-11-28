import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  FirstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  LastName: string;

  @IsEmail()
  @MaxLength(100)
  Email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(100)
  Password: string;
}