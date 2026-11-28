import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie } from './entities/movie.entity';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private readonly moviesRepository: Repository<Movie>,
  ) {}

  async create(createMovieDto: CreateMovieDto) {
    const movie = this.moviesRepository.create(createMovieDto);
    return this.moviesRepository.save(movie);
  }

  async findAll() {
    return this.moviesRepository.find({
      order: { MovieID: 'ASC' },
    });
  }

  async findOne(id: number) {
    const movie = await this.moviesRepository.findOne({
      where: { MovieID: id },
    });
    if (!movie) {
      throw new NotFoundException(`Movie #${id} not found`);
    }
    return movie;
  }

  async update(id: number, updateMovieDto: UpdateMovieDto) {
    const movie = await this.moviesRepository.findOne({
      where: { MovieID: id },
    });
    if (!movie) {
      throw new NotFoundException(`Movie #${id} not found`);
    }

    Object.assign(movie, updateMovieDto);
    return this.moviesRepository.save(movie);
  }

  async remove(id: number) {
    const movie = await this.moviesRepository.findOne({
      where: { MovieID: id },
    });
    if (!movie) {
      throw new NotFoundException(`Movie #${id} not found`);
    }

    await this.moviesRepository.remove(movie);
    return { deleted: true, MovieID: id };
  }
}