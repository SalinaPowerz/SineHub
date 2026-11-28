import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Showtime } from '../../showtimes/entities/showtime.entity';
import { Review } from '../../reviews/entities/review.entity';

@Entity('movies')
export class Movie {
  @PrimaryGeneratedColumn({ name: 'MovieID', type: 'int' })
  MovieID: number;

  @Column({ name: 'Title', type: 'varchar', length: 150, nullable: false })
  Title: string;

  @Column({ name: 'Synopsis', type: 'text', nullable: false })
  Synopsis: string;

  @Column({ name: 'DurationMinutes', type: 'int', nullable: false })
  DurationMinutes: number;

  @Column({ name: 'Genre', type: 'varchar', length: 50, nullable: false })
  Genre: string;

  @Column({ name: 'ReleaseDate', type: 'date', nullable: false })
  ReleaseDate: string;

  @OneToMany(() => Showtime, (showtime) => showtime.movie)
  showtimes: Showtime[];

  @OneToMany(() => Review, (review) => review.movie)
  reviews: Review[];
}