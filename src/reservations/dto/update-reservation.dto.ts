import { IsIn } from 'class-validator';

/** Only the status can change (cancel / confirm). Customers may only cancel. */
export class UpdateReservationDto {
  @IsIn(['confirmed', 'cancelled', 'pending'])
  reservationStatus: 'confirmed' | 'cancelled' | 'pending';
}
