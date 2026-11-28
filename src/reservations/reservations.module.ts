import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservationsService } from './reservations.service';
import {
  ReservationsController,
  UserReservationsController,
} from './reservations.controller';
import { Reservation } from './entities/reservation.entity';
import { ReservationSnack } from './entities/reservation-snack.entity';
import { UsersModule } from '../users/users.module';
import { ShowtimesModule } from '../showtimes/showtimes.module';
import { SnackbarItemsModule } from '../snackbar-items/snackbar-items.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Reservation, ReservationSnack]),
    UsersModule,
    ShowtimesModule,
    SnackbarItemsModule,
  ],
  controllers: [ReservationsController, UserReservationsController],
  providers: [ReservationsService],
  exports: [TypeOrmModule],
})
export class ReservationsModule {}
