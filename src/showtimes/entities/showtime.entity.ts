import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Movie } from '../../movies/entities/movie.entity';
import { decimalTransformer } from '../../common/utils/decimal.transformer';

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
    transformer: decimalTransformer,
  })
  TicketPrice: number;

  /** Total seats in the screen for this showing. */
  @Column({ name: 'Capacity', type: 'int', nullable: false, default: 50 })
  Capacity: number;

  @ManyToOne(() => Movie, (movie) => movie.showtimes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'MovieID' })
  movie: Movie;
}
