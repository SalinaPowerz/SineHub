import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ name: 'UserID', type: 'int' })
  UserID: number;

  @Column({ name: 'FirstName', type: 'varchar', length: 50, nullable: false })
  FirstName: string;

  @Column({ name: 'LastName', type: 'varchar', length: 50, nullable: false })
  LastName: string;

  @Column({
    name: 'Email',
    type: 'varchar',
    length: 100,
    nullable: false,
    unique: true,
  })
  Email: string;

  @Column({
    name: 'PasswordHash',
    type: 'varchar',
    length: 255,
    nullable: false,
  })
  PasswordHash: string;

  @Column({
    name: 'IsVerified',
    type: 'boolean',
    nullable: false,
    default: false,
  })
  IsVerified: boolean;

  @CreateDateColumn({
    name: 'CreatedAt',
    type: 'timestamp',
    nullable: false,
  })
  CreatedAt: Date;
}