import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsOptional,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class SnackOrderDto {
  @IsInt()
  @Min(1)
  itemId: number;

  @IsInt()
  @Min(1)
  @Max(20)
  quantity: number;
}

/**
 * totalAmount is NOT accepted - the server calculates it from the showtime
 * price and snack prices. userId is optional: customers can only book for
 * themselves, admins may book on behalf of someone.
 */
export class CreateReservationDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  userId?: number;

  @IsInt()
  @Min(1)
  showtimeId: number;

  @IsInt()
  @Min(1)
  @Max(20)
  numberOfSeats: number;

  /** Optional seat selection, e.g. ["A1","A2"]; length must equal numberOfSeats. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @Matches(/^[A-Za-z][0-9]{1,2}$/, { each: true, message: 'each seat must look like A1 or K12' })
  seatNumbers?: string[];

  /** Optional snack pre-order. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => SnackOrderDto)
  snacks?: SnackOrderDto[];
}
