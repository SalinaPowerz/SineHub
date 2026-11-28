import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  private sanitizeUser(user: User) {
    const { PasswordHash, ...safeUser } = user;
    return safeUser;
  }

  async create(createUserDto: CreateUserDto) {
    const existing = await this.usersRepository.findOne({
      where: { Email: createUserDto.Email },
    });
    if (existing) {
      throw new ConflictException('Email is already in use');
    }

    const passwordHash = await bcrypt.hash(createUserDto.Password, 10);

    const user = this.usersRepository.create({
      FirstName: createUserDto.FirstName,
      LastName: createUserDto.LastName,
      Email: createUserDto.Email,
      PasswordHash: passwordHash,
      IsVerified: createUserDto.IsVerified ?? false,
    });

    const saved = await this.usersRepository.save(user);
    return this.sanitizeUser(saved);
  }

  async findAll() {
    const users = await this.usersRepository.find({
      order: { UserID: 'ASC' },
    });
    return users.map((user) => this.sanitizeUser(user));
  }

  async findOne(id: number) {
    const user = await this.usersRepository.findOne({
      where: { UserID: id },
    });
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }
    return this.sanitizeUser(user);
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.usersRepository.findOne({
      where: { UserID: id },
    });
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }

    if (updateUserDto.Email && updateUserDto.Email !== user.Email) {
      const emailOwner = await this.usersRepository.findOne({
        where: { Email: updateUserDto.Email },
      });
      if (emailOwner) {
        throw new ConflictException('Email is already in use');
      }
      user.Email = updateUserDto.Email;
    }

    if (updateUserDto.FirstName !== undefined) {
      user.FirstName = updateUserDto.FirstName;
    }
    if (updateUserDto.LastName !== undefined) {
      user.LastName = updateUserDto.LastName;
    }
    if (updateUserDto.IsVerified !== undefined) {
      user.IsVerified = updateUserDto.IsVerified;
    }
    if (updateUserDto.Password) {
      user.PasswordHash = await bcrypt.hash(updateUserDto.Password, 10);
    }

    const updated = await this.usersRepository.save(user);
    return this.sanitizeUser(updated);
  }

  async remove(id: number) {
    const user = await this.usersRepository.findOne({
      where: { UserID: id },
    });
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }

    await this.usersRepository.remove(user);
    return { deleted: true, UserID: id };
  }
}