import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateReviewDto {
  @IsInt()
  @Min(1)
  UserID: number;

  @IsInt()
  @Min(1)
  MovieID: number;

  @IsInt()
  @Min(1)
  @Max(5)
  Score: number;

  @IsOptional()
  @IsString()
  Comment?: string | null;
}