import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateShowtimeDto {
  @IsInt()
  @Min(1)
  MovieID: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  ScreenName: string;

  @IsDateString()
  ShowtimeDateTime: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  TicketPrice: number;
}