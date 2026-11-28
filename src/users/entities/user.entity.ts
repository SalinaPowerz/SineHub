import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';
import type { Role } from '../../common/decorators/roles.decorator';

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

  // select:false => never returned by find()/relations, so it cannot leak.
  @Column({
    name: 'PasswordHash',
    type: 'varchar',
    length: 255,
    nullable: false,
    select: false,
  })
  PasswordHash: string;

  @Column({ name: 'IsVerified', type: 'boolean', nullable: false, default: false })
  IsVerified: boolean;

  @Column({
    name: 'Role',
    type: 'varchar',
    length: 20,
    nullable: false,
    default: 'customer',
  })
  Role: Role;

  @Column({
    name: 'VerificationToken',
    type: 'varchar',
    length: 64,
    nullable: true,
    select: false,
  })
  VerificationToken: string | null;

  @CreateDateColumn({ name: 'CreatedAt', type: 'timestamp', nullable: false })
  CreatedAt: Date;
}
