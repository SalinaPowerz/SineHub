import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, FindOptionsWhere, Not, Repository } from 'typeorm';
import { Reservation } from './entities/reservation.entity';
import { ReservationSnack } from './entities/reservation-snack.entity';
import { User } from '../users/entities/user.entity';
import { Showtime } from '../showtimes/entities/showtime.entity';
import { SnackbarItem } from '../snackbar-items/entities/snackbar-item.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ListReservationsQueryDto } from './dto/list-reservations-query.dto';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { assertOwnerOrAdmin } from '../common/utils/ownership';
import { Paginated, pageMeta } from '../common/utils/paginated';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { round2 } from '../common/utils/decimal.transformer';

const RELATIONS = { showtime: { movie: true }, snacks: { item: true } } as const;

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
    private readonly dataSource: DataSource,
  ) {}

  async create(actor: AuthUser, dto: CreateReservationDto) {
    let userId = actor.userId;
    if (dto.userId !== undefined && dto.userId !== actor.userId) {
      if (actor.role !== 'admin') {
        throw new ForbiddenException('You can only make reservations for yourself');
      }
      userId = dto.userId;
    }

    const seatNumbers = dto.seatNumbers?.map((s) => s.toUpperCase());
    if (seatNumbers) {
      if (new Set(seatNumbers).size !== seatNumbers.length) {
        throw new BadRequestException('Duplicate seat numbers in request');
      }
      if (seatNumbers.length !== dto.numberOfSeats) {
        throw new BadRequestException('seatNumbers length must equal numberOfSeats');
      }
    }

    // One transaction + row locks => two people cannot grab the last seat/snack.
    const id = await this.dataSource.transaction(async (manager) => {
      const user = await manager.findOne(User, { where: { UserID: userId } });
      if (!user) throw new NotFoundException(`User #${userId} not found`);

      const showtime = await manager.findOne(Showtime, {
        where: { ShowtimeID: dto.showtimeId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!showtime) throw new NotFoundException(`Showtime #${dto.showtimeId} not found`);
      if (new Date(showtime.ShowtimeDateTime).getTime() < Date.now()) {
        throw new BadRequestException('This showtime has already started');
      }

      const live = await manager.find(Reservation, {
        where: { ShowtimeID: showtime.ShowtimeID, ReservationStatus: Not('cancelled') },
        select: { NumberOfSeats: true, SeatNumbers: true },
      });
      const booked = live.reduce((sum, r) => sum + r.NumberOfSeats, 0);
      if (booked + dto.numberOfSeats > showtime.Capacity) {
        throw new ConflictException('No seats available');
      }
      if (seatNumbers) {
        const taken = new Set(live.flatMap((r) => (r.SeatNumbers ? r.SeatNumbers.split(',') : [])));
        const clash = seatNumbers.filter((s) => taken.has(s));
        if (clash.length) throw new ConflictException(`Seat(s) already taken: ${clash.join(', ')}`);
      }

      let snackTotal = 0;
      const lines: Partial<ReservationSnack>[] = [];
      for (const order of dto.snacks ?? []) {
        const item = await manager.findOne(SnackbarItem, {
          where: { ItemID: order.itemId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!item) throw new NotFoundException(`Snack item #${order.itemId} not found`);
        if (item.StockQuantity < order.quantity) {
          throw new ConflictException(`Not enough stock for ${item.ItemName}`);
        }
        item.StockQuantity -= order.quantity;
        await manager.save(item);
        snackTotal += item.Price * order.quantity;
        lines.push({ ItemID: item.ItemID, Quantity: order.quantity, UnitPrice: item.Price });
      }

      const reservation = await manager.save(
        manager.create(Reservation, {
          UserID: userId,
          ShowtimeID: showtime.ShowtimeID,
          NumberOfSeats: dto.numberOfSeats,
          SeatNumbers: seatNumbers ? seatNumbers.join(',') : null,
          TotalAmount: round2(showtime.TicketPrice * dto.numberOfSeats + snackTotal),
          ReservationStatus: 'confirmed',
        }),
      );
      for (const line of lines) {
        await manager.save(
          manager.create(ReservationSnack, { ...line, ReservationID: reservation.ReservationID }),
        );
      }
      return reservation.ReservationID;
    });

    return this.loadOne(id);
  }

  /** Customers see their own reservations; admins see everything (filterable). */
  async findAll(actor: AuthUser, query: ListReservationsQueryDto) {
    const where: FindOptionsWhere<Reservation> = {};
    if (actor.role === 'admin') {
      if (query.userId) where.UserID = query.userId;
    } else {
      where.UserID = actor.userId;
    }
    if (query.showtimeId) where.ShowtimeID = query.showtimeId;
    if (query.status) where.ReservationStatus = query.status;
    return this.list(where, query);
  }

  /** GET /users/:userId/reservations - purchase history. */
  async findByUser(actor: AuthUser, userId: number, query: PaginationQueryDto) {
    assertOwnerOrAdmin(actor, userId);
    return this.list({ UserID: userId }, query);
  }

  private async list(where: FindOptionsWhere<Reservation>, query: PaginationQueryDto) {
    const [items, total] = await this.reservationsRepository.findAndCount({
      where,
      relations: RELATIONS,
      order: { ReservationID: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return new Paginated(items, pageMeta(query.page, query.limit, total));
  }

  private async loadOne(id: number) {
    const reservation = await this.reservationsRepository.findOne({
      where: { ReservationID: id },
      relations: RELATIONS,
    });
    if (!reservation) throw new NotFoundException(`Reservation #${id} not found`);
    return reservation;
  }

  async findOne(actor: AuthUser, id: number) {
    const reservation = await this.loadOne(id);
    assertOwnerOrAdmin(actor, reservation.UserID);
    return reservation;
  }

  async update(actor: AuthUser, id: number, dto: UpdateReservationDto) {
    const existing = await this.loadOne(id);
    assertOwnerOrAdmin(actor, existing.UserID);

    if (actor.role !== 'admin' && dto.reservationStatus !== 'cancelled') {
      throw new ForbiddenException('Customers can only cancel a reservation');
    }
    if (existing.ReservationStatus === dto.reservationStatus) return existing;
    if (existing.ReservationStatus === 'cancelled') {
      throw new ConflictException('Cancelled reservations cannot be reactivated');
    }

    await this.dataSource.transaction(async (manager) => {
      if (dto.reservationStatus === 'cancelled') await this.restoreStock(manager, id);
      await manager.update(Reservation, { ReservationID: id }, {
        ReservationStatus: dto.reservationStatus,
      });
    });
    return this.loadOne(id);
  }

  async remove(actor: AuthUser, id: number) {
    const existing = await this.loadOne(id);
    assertOwnerOrAdmin(actor, existing.UserID);
    await this.dataSource.transaction(async (manager) => {
      if (existing.ReservationStatus !== 'cancelled') await this.restoreStock(manager, id);
      await manager.delete(Reservation, { ReservationID: id });
    });
  }

  /** Give pre-ordered snacks back to inventory when a booking is cancelled/deleted. */
  private async restoreStock(manager: EntityManager, reservationId: number) {
    const lines = await manager.find(ReservationSnack, { where: { ReservationID: reservationId } });
    for (const line of lines) {
      await manager.increment(SnackbarItem, { ItemID: line.ItemID }, 'StockQuantity', line.Quantity);
    }
  }
}
