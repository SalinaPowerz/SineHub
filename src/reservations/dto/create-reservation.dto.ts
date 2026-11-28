import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateReservationDto {
  @IsInt()
  @Min(1)
  UserID: number;

  @IsInt()
  @Min(1)
  ShowtimeID: number;

  @IsInt()
  @Min(1)
  @Max(100)
  NumberOfSeats: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  TotalAmount: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @IsIn(['confirmed', 'cancelled', 'pending'])
  ReservationStatus?: string;
}