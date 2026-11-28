import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { Movie } from '../movies/entities/movie.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ListReviewsQueryDto } from './dto/list-reviews-query.dto';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { assertOwnerOrAdmin } from '../common/utils/ownership';
import { Paginated, pageMeta } from '../common/utils/paginated';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewsRepository: Repository<Review>,
    @InjectRepository(Movie)
    private readonly moviesRepository: Repository<Movie>,
  ) {}

  /** Only expose the reviewer's public name, never email/role/etc. */
  private toPublic(review: Review) {
    const { user, ...rest } = review;
    return {
      ...rest,
      reviewer: user
        ? { UserID: user.UserID, FirstName: user.FirstName, LastName: user.LastName }
        : undefined,
    };
  }

  private async assertMovieExists(movieId: number) {
    const movie = await this.moviesRepository.findOne({ where: { MovieID: movieId } });
    if (!movie) throw new NotFoundException(`Movie #${movieId} not found`);
  }

  async create(actor: AuthUser, dto: CreateReviewDto) {
    await this.assertMovieExists(dto.movieId);
    const dup = await this.reviewsRepository.findOne({
      where: { UserID: actor.userId, MovieID: dto.movieId },
    });
    if (dup) throw new ConflictException('Duplicate review');

    const saved = await this.reviewsRepository.save(
      this.reviewsRepository.create({
        UserID: actor.userId,
        MovieID: dto.movieId,
        Score: dto.score,
        Comment: dto.comment ?? null,
      }),
    );
    return this.findOne(saved.ReviewID);
  }

  async findAll(query: ListReviewsQueryDto) {
    const where: FindOptionsWhere<Review> = {};
    if (query.movieId) where.MovieID = query.movieId;
    if (query.userId) where.UserID = query.userId;
    const [items, total] = await this.reviewsRepository.findAndCount({
      where,
      relations: { user: true },
      order: { ReviewID: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return new Paginated(
      items.map((r) => this.toPublic(r)),
      pageMeta(query.page, query.limit, total),
    );
  }

  /** GET /movies/:movieId/reviews */
  async findByMovie(movieId: number, query: PaginationQueryDto) {
    await this.assertMovieExists(movieId);
    const [items, total] = await this.reviewsRepository.findAndCount({
      where: { MovieID: movieId },
      relations: { user: true },
      order: { ReviewID: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    const avg = await this.reviewsRepository
      .createQueryBuilder('r')
      .select('AVG(r.Score)', 'avg')
      .where('r.MovieID = :movieId', { movieId })
      .getRawOne<{ avg: string | null }>();
    return new Paginated(items.map((r) => this.toPublic(r)), {
      ...pageMeta(query.page, query.limit, total),
      averageScore: avg?.avg ? Math.round(Number(avg.avg) * 100) / 100 : null,
    });
  }

  async findOne(id: number) {
    const review = await this.reviewsRepository.findOne({
      where: { ReviewID: id },
      relations: { user: true },
    });
    if (!review) throw new NotFoundException(`Review #${id} not found`);
    return this.toPublic(review);
  }

  async update(actor: AuthUser, id: number, dto: UpdateReviewDto) {
    const review = await this.reviewsRepository.findOne({ where: { ReviewID: id } });
    if (!review) throw new NotFoundException(`Review #${id} not found`);
    assertOwnerOrAdmin(actor, review.UserID);
    if (dto.score !== undefined) review.Score = dto.score;
    if (dto.comment !== undefined) review.Comment = dto.comment;
    await this.reviewsRepository.save(review);
    return this.findOne(id);
  }

  async remove(actor: AuthUser, id: number) {
    const review = await this.reviewsRepository.findOne({ where: { ReviewID: id } });
    if (!review) throw new NotFoundException(`Review #${id} not found`);
    assertOwnerOrAdmin(actor, review.UserID);
    await this.reviewsRepository.remove(review);
  }
}
