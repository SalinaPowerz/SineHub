import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Check,
  Unique,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Movie } from '../../movies/entities/movie.entity';

@Entity('reviews')
@Unique('UQ_reviews_user_movie', ['UserID', 'MovieID'])
export class Review {
  @PrimaryGeneratedColumn({ name: 'ReviewID', type: 'int' })
  ReviewID: number;

  @Column({ name: 'UserID', type: 'int', nullable: false })
  UserID: number;

  @Column({ name: 'MovieID', type: 'int', nullable: false })
  MovieID: number;

  @Column({ name: 'Score', type: 'int', nullable: false })
  @Check('`Score` BETWEEN 1 AND 5')
  Score: number;

  @Column({ name: 'Comment', type: 'text', nullable: true })
  Comment: string | null;

  @CreateDateColumn({
    name: 'ReviewDate',
    type: 'timestamp',
    nullable: false,
  })
  ReviewDate: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'UserID' })
  user: User;

  @ManyToOne(() => Movie, (movie) => movie.reviews, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'MovieID' })
  movie: Movie;
}