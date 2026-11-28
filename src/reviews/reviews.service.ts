import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { User } from '../users/entities/user.entity';
import { Movie } from '../movies/entities/movie.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewsRepository: Repository<Review>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Movie)
    private readonly moviesRepository: Repository<Movie>,
  ) {}

  private async validateForeignKeys(userId?: number, movieId?: number) {
    if (userId !== undefined) {
      const userExists = await this.usersRepository.findOne({
        where: { UserID: userId },
      });
      if (!userExists) {
        throw new BadRequestException(`User #${userId} does not exist`);
      }
    }

    if (movieId !== undefined) {
      const movieExists = await this.moviesRepository.findOne({
        where: { MovieID: movieId },
      });
      if (!movieExists) {
        throw new BadRequestException(`Movie #${movieId} does not exist`);
      }
    }
  }

  async create(createReviewDto: CreateReviewDto) {
    await this.validateForeignKeys(
      createReviewDto.UserID,
      createReviewDto.MovieID,
    );

    const review = this.reviewsRepository.create({
      UserID: createReviewDto.UserID,
      MovieID: createReviewDto.MovieID,
      Score: createReviewDto.Score,
      Comment: createReviewDto.Comment ?? null,
    });

    return this.reviewsRepository.save(review);
  }

  async findAll() {
    return this.reviewsRepository.find({
      relations: { user: true, movie: true },
      order: { ReviewID: 'ASC' },
    });
  }

  async findOne(id: number) {
    const review = await this.reviewsRepository.findOne({
      where: { ReviewID: id },
      relations: { user: true, movie: true },
    });
    if (!review) {
      throw new NotFoundException(`Review #${id} not found`);
    }
    return review;
  }

  async update(id: number, updateReviewDto: UpdateReviewDto) {
    const review = await this.reviewsRepository.findOne({
      where: { ReviewID: id },
    });
    if (!review) {
      throw new NotFoundException(`Review #${id} not found`);
    }

    await this.validateForeignKeys(
      updateReviewDto.UserID,
      updateReviewDto.MovieID,
    );

    Object.assign(review, updateReviewDto);
    return this.reviewsRepository.save(review);
  }

  async remove(id: number) {
    const review = await this.reviewsRepository.findOne({
      where: { ReviewID: id },
    });
    if (!review) {
      throw new NotFoundException(`Review #${id} not found`);
    }

    await this.reviewsRepository.remove(review);
    return { deleted: true, ReviewID: id };
  }
}