import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

/** userId is NOT accepted: the reviewer is always the logged-in user. */
export class CreateReviewDto {
  @IsInt()
  @Min(1)
  movieId: number;

  @IsInt()
  @Min(1)
  @Max(5)
  score: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  comment?: string;
}
