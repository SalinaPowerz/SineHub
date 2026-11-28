import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShowtimesService } from './showtimes.service';
import { ShowtimesController } from './showtimes.controller';
import { Showtime } from './entities/showtime.entity';
import { Reservation } from '../reservations/entities/reservation.entity';
import { MoviesModule } from '../movies/movies.module';

@Module({
  imports: [TypeOrmModule.forFeature([Showtime, Reservation]), MoviesModule],
  controllers: [ShowtimesController],
  providers: [ShowtimesService],
  exports: [TypeOrmModule],
})
export class ShowtimesModule {}
