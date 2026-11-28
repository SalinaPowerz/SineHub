import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie } from './entities/movie.entity';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { ListMoviesQueryDto } from './dto/list-movies-query.dto';
import { Paginated, pageMeta } from '../common/utils/paginated';

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private readonly moviesRepository: Repository<Movie>,
  ) {}

  private async assertNotDuplicate(title: string, releaseDate: string, exceptId?: number) {
    const dup = await this.moviesRepository.findOne({
      where: { Title: title, ReleaseDate: releaseDate.slice(0, 10) },
    });
    if (dup && dup.MovieID !== exceptId) throw new ConflictException('Movie exists');
  }

  async create(dto: CreateMovieDto) {
    await this.assertNotDuplicate(dto.title, dto.releaseDate);
    const movie = this.moviesRepository.create({
      Title: dto.title,
      Synopsis: dto.synopsis,
      DurationMinutes: dto.durationMinutes,
      Genre: dto.genre,
      ReleaseDate: dto.releaseDate.slice(0, 10),
    });
    return this.moviesRepository.save(movie);
  }

  async findAll(query: ListMoviesQueryDto) {
    const [items, total] = await this.moviesRepository.findAndCount({
      where: query.genre ? { Genre: query.genre } : {},
      order: { MovieID: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return new Paginated(items, pageMeta(query.page, query.limit, total));
  }

  async findOne(id: number) {
    const movie = await this.moviesRepository.findOne({ where: { MovieID: id } });
    if (!movie) throw new NotFoundException(`Movie #${id} not found`);
    return movie;
  }

  async update(id: number, dto: UpdateMovieDto) {
    const movie = await this.findOne(id);
    const title = dto.title ?? movie.Title;
    const releaseDate = dto.releaseDate?.slice(0, 10) ?? movie.ReleaseDate;
    if (dto.title !== undefined || dto.releaseDate !== undefined) {
      await this.assertNotDuplicate(title, String(releaseDate), id);
    }
    if (dto.title !== undefined) movie.Title = dto.title;
    if (dto.synopsis !== undefined) movie.Synopsis = dto.synopsis;
    if (dto.durationMinutes !== undefined) movie.DurationMinutes = dto.durationMinutes;
    if (dto.genre !== undefined) movie.Genre = dto.genre;
    if (dto.releaseDate !== undefined) movie.ReleaseDate = dto.releaseDate.slice(0, 10);
    return this.moviesRepository.save(movie);
  }

  async remove(id: number) {
    const movie = await this.findOne(id);
    await this.moviesRepository.remove(movie);
  }
}
