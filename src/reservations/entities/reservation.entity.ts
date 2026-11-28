import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Showtime } from '../../showtimes/entities/showtime.entity';
import { ReservationSnack } from './reservation-snack.entity';
import { decimalTransformer } from '../../common/utils/decimal.transformer';

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn({ name: 'ReservationID', type: 'int' })
  ReservationID: number;

  @Column({ name: 'UserID', type: 'int', nullable: false })
  UserID: number;

  @Column({ name: 'ShowtimeID', type: 'int', nullable: false })
  ShowtimeID: number;

  @Column({ name: 'NumberOfSeats', type: 'int', nullable: false })
  NumberOfSeats: number;

  /** Optional comma-separated seat labels, e.g. "A1,A2,A3". */
  @Column({ name: 'SeatNumbers', type: 'varchar', length: 255, nullable: true })
  SeatNumbers: string | null;

  /** Calculated by the server (tickets + pre-ordered snacks). */
  @Column({
    name: 'TotalAmount',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: decimalTransformer,
  })
  TotalAmount: number;

  @Column({
    name: 'ReservationStatus',
    type: 'varchar',
    length: 20,
    nullable: false,
    default: 'confirmed',
  })
  ReservationStatus: string;

  @CreateDateColumn({ name: 'ReservationDate', type: 'timestamp', nullable: false })
  ReservationDate: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'UserID' })
  user: User;

  @ManyToOne(() => Showtime, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ShowtimeID' })
  showtime: Showtime;

  @OneToMany(() => ReservationSnack, (line) => line.reservation)
  snacks: ReservationSnack[];
}
