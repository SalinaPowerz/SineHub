import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Showtime } from './entities/showtime.entity';
import { Movie } from '../movies/entities/movie.entity';
import { CreateShowtimeDto } from './dto/create-showtime.dto';
import { UpdateShowtimeDto } from './dto/update-showtime.dto';

@Injectable()
export class ShowtimesService {
  constructor(
    @InjectRepository(Showtime)
    private readonly showtimesRepository: Repository<Showtime>,
    @InjectRepository(Movie)
    private readonly moviesRepository: Repository<Movie>,
  ) {}

  private async validateMovieExists(movieId?: number) {
    if (movieId !== undefined) {
      const movieExists = await this.moviesRepository.findOne({
        where: { MovieID: movieId },
      });
      if (!movieExists) {
        throw new BadRequestException(`Movie #${movieId} does not exist`);
      }
    }
  }

  async create(createShowtimeDto: CreateShowtimeDto) {
    await this.validateMovieExists(createShowtimeDto.MovieID);

    const showtime = this.showtimesRepository.create({
      MovieID: createShowtimeDto.MovieID,
      ScreenName: createShowtimeDto.ScreenName,
      ShowtimeDateTime: new Date(createShowtimeDto.ShowtimeDateTime),
      TicketPrice: createShowtimeDto.TicketPrice,
    });

    return this.showtimesRepository.save(showtime);
  }

  async findAll() {
    return this.showtimesRepository.find({
      relations: { movie: true },
      order: { ShowtimeID: 'ASC' },
    });
  }

  async findOne(id: number) {
    const showtime = await this.showtimesRepository.findOne({
      where: { ShowtimeID: id },
      relations: { movie: true },
    });
    if (!showtime) {
      throw new NotFoundException(`Showtime #${id} not found`);
    }
    return showtime;
  }

  async update(id: number, updateShowtimeDto: UpdateShowtimeDto) {
    const showtime = await this.showtimesRepository.findOne({
      where: { ShowtimeID: id },
    });
    if (!showtime) {
      throw new NotFoundException(`Showtime #${id} not found`);
    }

    await this.validateMovieExists(updateShowtimeDto.MovieID);

    if (updateShowtimeDto.MovieID !== undefined) {
      showtime.MovieID = updateShowtimeDto.MovieID;
    }
    if (updateShowtimeDto.ScreenName !== undefined) {
      showtime.ScreenName = updateShowtimeDto.ScreenName;
    }
    if (updateShowtimeDto.ShowtimeDateTime !== undefined) {
      showtime.ShowtimeDateTime = new Date(updateShowtimeDto.ShowtimeDateTime);
    }
    if (updateShowtimeDto.TicketPrice !== undefined) {
      showtime.TicketPrice = updateShowtimeDto.TicketPrice;
    }

    return this.showtimesRepository.save(showtime);
  }

  async remove(id: number) {
    const showtime = await this.showtimesRepository.findOne({
      where: { ShowtimeID: id },
    });
    if (!showtime) {
      throw new NotFoundException(`Showtime #${id} not found`);
    }

    await this.showtimesRepository.remove(showtime);
    return { deleted: true, ShowtimeID: id };
  }
}