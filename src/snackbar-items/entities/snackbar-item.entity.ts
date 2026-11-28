import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { decimalTransformer } from '../../common/utils/decimal.transformer';

@Entity('snackbar_items')
export class SnackbarItem {
  @PrimaryGeneratedColumn({ name: 'ItemID', type: 'int' })
  ItemID: number;

  @Column({ name: 'ItemName', type: 'varchar', length: 100, nullable: false })
  ItemName: string;

  @Column({ name: 'Category', type: 'varchar', length: 50, nullable: false })
  Category: string;

  @Column({
    name: 'Price',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: decimalTransformer,
  })
  Price: number;

  @Column({ name: 'StockQuantity', type: 'int', nullable: false, default: 0 })
  StockQuantity: number;
}
