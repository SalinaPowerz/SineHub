import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Movie } from '../../movies/entities/movie.entity';

@Entity('showtimes')
export class Showtime {
  @PrimaryGeneratedColumn({ name: 'ShowtimeID', type: 'int' })
  ShowtimeID: number;

  @Column({ name: 'MovieID', type: 'int', nullable: false })
  MovieID: number;

  @Column({ name: 'ScreenName', type: 'varchar', length: 50, nullable: false })
  ScreenName: string;

  @Column({ name: 'ShowtimeDateTime', type: 'datetime', nullable: false })
  ShowtimeDateTime: Date;

  @Column({
    name: 'TicketPrice',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
  })
  TicketPrice: number;

  @ManyToOne(() => Movie, (movie) => movie.showtimes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'MovieID' })
  movie: Movie;
}