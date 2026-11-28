import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Showtime } from '../../showtimes/entities/showtime.entity';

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

  @Column({
    name: 'TotalAmount',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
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

  @CreateDateColumn({
    name: 'ReservationDate',
    type: 'timestamp',
    nullable: false,
  })
  ReservationDate: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'UserID' })
  user: User;

  @ManyToOne(() => Showtime, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ShowtimeID' })
  showtime: Showtime;
}