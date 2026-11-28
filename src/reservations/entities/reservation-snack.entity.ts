import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Reservation } from './reservation.entity';
import { SnackbarItem } from '../../snackbar-items/entities/snackbar-item.entity';
import { decimalTransformer } from '../../common/utils/decimal.transformer';

/** A pre-ordered snack attached to a reservation (junction with price snapshot). */
@Entity('reservation_snacks')
export class ReservationSnack {
  @PrimaryGeneratedColumn({ name: 'ReservationSnackID', type: 'int' })
  ReservationSnackID: number;

  @Column({ name: 'ReservationID', type: 'int', nullable: false })
  ReservationID: number;

  @Column({ name: 'ItemID', type: 'int', nullable: false })
  ItemID: number;

  @Column({ name: 'Quantity', type: 'int', nullable: false })
  Quantity: number;

  @Column({
    name: 'UnitPrice',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: decimalTransformer,
  })
  UnitPrice: number;

  @ManyToOne(() => Reservation, (r) => r.snacks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ReservationID' })
  reservation: Reservation;

  @ManyToOne(() => SnackbarItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ItemID' })
  item: SnackbarItem;
}
