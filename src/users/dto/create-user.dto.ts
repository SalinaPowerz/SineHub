import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  FirstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  LastName: string;

  @IsEmail()
  @IsNotEmpty()
  @MaxLength(100)
  Email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(255)
  Password: string;

  @IsOptional()
  @IsBoolean()
  IsVerified?: boolean;
}