import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation } from './entities/reservation.entity';
import { User } from '../users/entities/user.entity';
import { Showtime } from '../showtimes/entities/showtime.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Showtime)
    private readonly showtimesRepository: Repository<Showtime>,
  ) {}

  private async validateForeignKeys(userId?: number, showtimeId?: number) {
    if (userId !== undefined) {
      const userExists = await this.usersRepository.findOne({
        where: { UserID: userId },
      });
      if (!userExists) {
        throw new BadRequestException(`User #${userId} does not exist`);
      }
    }

    if (showtimeId !== undefined) {
      const showtimeExists = await this.showtimesRepository.findOne({
        where: { ShowtimeID: showtimeId },
      });
      if (!showtimeExists) {
        throw new BadRequestException(`Showtime #${showtimeId} does not exist`);
      }
    }
  }

  async create(createReservationDto: CreateReservationDto) {
    await this.validateForeignKeys(
      createReservationDto.UserID,
      createReservationDto.ShowtimeID,
    );

    const reservation = this.reservationsRepository.create({
      UserID: createReservationDto.UserID,
      ShowtimeID: createReservationDto.ShowtimeID,
      NumberOfSeats: createReservationDto.NumberOfSeats,
      TotalAmount: createReservationDto.TotalAmount,
      ReservationStatus: createReservationDto.ReservationStatus ?? 'confirmed',
    });

    return this.reservationsRepository.save(reservation);
  }

  async findAll() {
    return this.reservationsRepository.find({
      relations: { user: true, showtime: true },
      order: { ReservationID: 'ASC' },
    });
  }

  async findOne(id: number) {
    const reservation = await this.reservationsRepository.findOne({
      where: { ReservationID: id },
      relations: { user: true, showtime: true },
    });
    if (!reservation) {
      throw new NotFoundException(`Reservation #${id} not found`);
    }
    return reservation;
  }

  async update(id: number, updateReservationDto: UpdateReservationDto) {
    const reservation = await this.reservationsRepository.findOne({
      where: { ReservationID: id },
    });
    if (!reservation) {
      throw new NotFoundException(`Reservation #${id} not found`);
    }

    await this.validateForeignKeys(
      updateReservationDto.UserID,
      updateReservationDto.ShowtimeID,
    );

    Object.assign(reservation, updateReservationDto);
    return this.reservationsRepository.save(reservation);
  }

  async remove(id: number) {
    const reservation = await this.reservationsRepository.findOne({
      where: { ReservationID: id },
    });
    if (!reservation) {
      throw new NotFoundException(`Reservation #${id} not found`);
    }

    await this.reservationsRepository.remove(reservation);
    return { deleted: true, ReservationID: id };
  }
}