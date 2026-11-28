import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsWhere, Repository } from 'typeorm';
import { Showtime } from './entities/showtime.entity';
import { Movie } from '../movies/entities/movie.entity';
import { Reservation } from '../reservations/entities/reservation.entity';
import { CreateShowtimeDto } from './dto/create-showtime.dto';
import { UpdateShowtimeDto } from './dto/update-showtime.dto';
import { ListShowtimesQueryDto } from './dto/list-showtimes-query.dto';
import { Paginated, pageMeta } from '../common/utils/paginated';

@Injectable()
export class ShowtimesService {
  constructor(
    @InjectRepository(Showtime)
    private readonly showtimesRepository: Repository<Showtime>,
    @InjectRepository(Movie)
    private readonly moviesRepository: Repository<Movie>,
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
  ) {}

  private async assertMovieExists(movieId: number) {
    const movie = await this.moviesRepository.findOne({ where: { MovieID: movieId } });
    if (!movie) throw new NotFoundException(`Movie #${movieId} not found`);
  }

  /** Seats already booked (non-cancelled) per showtime. */
  private async takenCounts(ids: number[]) {
    const map = new Map<number, number>();
    if (ids.length === 0) return map;
    const rows = await this.reservationsRepository
      .createQueryBuilder('r')
      .select('r.ShowtimeID', 'showtimeId')
      .addSelect('SUM(r.NumberOfSeats)', 'taken')
      .where('r.ShowtimeID IN (:...ids)', { ids })
      .andWhere("r.ReservationStatus <> 'cancelled'")
      .groupBy('r.ShowtimeID')
      .getRawMany<{ showtimeId: number; taken: string }>();
    rows.forEach((r) => map.set(Number(r.showtimeId), Number(r.taken)));
    return map;
  }

  private withAvailability(s: Showtime, taken: number) {
    return { ...s, availableSeats: Math.max(0, s.Capacity - taken) };
  }

  async create(dto: CreateShowtimeDto) {
    await this.assertMovieExists(dto.movieId);
    const saved = await this.showtimesRepository.save(
      this.showtimesRepository.create({
        MovieID: dto.movieId,
        ScreenName: dto.screenName,
        ShowtimeDateTime: new Date(dto.showtimeDateTime),
        TicketPrice: dto.ticketPrice,
        Capacity: dto.capacity ?? 50,
      }),
    );
    return this.findOne(saved.ShowtimeID);
  }

  async findAll(query: ListShowtimesQueryDto) {
    const where: FindOptionsWhere<Showtime> = {};
    if (query.movieId) where.MovieID = query.movieId;
    if (query.date) {
      const day = query.date.slice(0, 10);
      where.ShowtimeDateTime = Between(
        new Date(`${day}T00:00:00`),
        new Date(`${day}T23:59:59.999`),
      );
    }
    const [items, total] = await this.showtimesRepository.findAndCount({
      where,
      relations: { movie: true },
      order: { ShowtimeDateTime: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    const taken = await this.takenCounts(items.map((s) => s.ShowtimeID));
    return new Paginated(
      items.map((s) => this.withAvailability(s, taken.get(s.ShowtimeID) ?? 0)),
      pageMeta(query.page, query.limit, total),
    );
  }

  async findOne(id: number) {
    const showtime = await this.showtimesRepository.findOne({
      where: { ShowtimeID: id },
      relations: { movie: true },
    });
    if (!showtime) throw new NotFoundException(`Showtime #${id} not found`);
    const taken = await this.takenCounts([id]);
    return this.withAvailability(showtime, taken.get(id) ?? 0);
  }

  /** Seat map data: capacity, taken seat labels, free count. */
  async getSeats(id: number) {
    const showtime = await this.showtimesRepository.findOne({ where: { ShowtimeID: id } });
    if (!showtime) throw new NotFoundException(`Showtime #${id} not found`);
    const active = await this.reservationsRepository.find({
      where: { ShowtimeID: id },
      select: { ReservationStatus: true, NumberOfSeats: true, SeatNumbers: true },
    });
    const live = active.filter((r) => r.ReservationStatus !== 'cancelled');
    const takenSeats = live
      .flatMap((r) => (r.SeatNumbers ? r.SeatNumbers.split(',') : []))
      .sort();
    const booked = live.reduce((sum, r) => sum + r.NumberOfSeats, 0);
    return {
      ShowtimeID: id,
      Capacity: showtime.Capacity,
      BookedSeats: booked,
      AvailableSeats: Math.max(0, showtime.Capacity - booked),
      TakenSeatNumbers: takenSeats,
    };
  }

  async update(id: number, dto: UpdateShowtimeDto) {
    const showtime = await this.showtimesRepository.findOne({ where: { ShowtimeID: id } });
    if (!showtime) throw new NotFoundException(`Showtime #${id} not found`);
    if (dto.movieId !== undefined) {
      await this.assertMovieExists(dto.movieId);
      showtime.MovieID = dto.movieId;
    }
    if (dto.screenName !== undefined) showtime.ScreenName = dto.screenName;
    if (dto.showtimeDateTime !== undefined) {
      showtime.ShowtimeDateTime = new Date(dto.showtimeDateTime);
    }
    if (dto.ticketPrice !== undefined) showtime.TicketPrice = dto.ticketPrice;
    if (dto.capacity !== undefined) showtime.Capacity = dto.capacity;
    await this.showtimesRepository.save(showtime);
    return this.findOne(id);
  }

  async remove(id: number) {
    const showtime = await this.showtimesRepository.findOne({ where: { ShowtimeID: id } });
    if (!showtime) throw new NotFoundException(`Showtime #${id} not found`);
    await this.showtimesRepository.remove(showtime);
  }
}
