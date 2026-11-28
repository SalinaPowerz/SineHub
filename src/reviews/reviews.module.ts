import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewsService } from './reviews.service';
import { MovieReviewsController, ReviewsController } from './reviews.controller';
import { Review } from './entities/review.entity';
import { UsersModule } from '../users/users.module';
import { MoviesModule } from '../movies/movies.module';

@Module({
  imports: [TypeOrmModule.forFeature([Review]), UsersModule, MoviesModule],
  controllers: [ReviewsController, MovieReviewsController],
  providers: [ReviewsService],
  exports: [TypeOrmModule],
})
export class ReviewsModule {}
