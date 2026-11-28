import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateMovieDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  Title: string;

  @IsString()
  @IsNotEmpty()
  Synopsis: string;

  @IsInt()
  @Min(1)
  @Max(1000)
  DurationMinutes: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  Genre: string;

  @IsDateString()
  ReleaseDate: string;
}