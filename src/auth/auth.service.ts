import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const emailNormalized = dto.Email.trim().toLowerCase();
    const existing = await this.usersRepository.findOne({
      where: { Email: emailNormalized },
    });

    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(dto.Password, 10);
    const user = this.usersRepository.create({
      FirstName: dto.FirstName.trim(),
      LastName: dto.LastName.trim(),
      Email: emailNormalized,
      PasswordHash: passwordHash,
      IsVerified: false,
    });

    const saved = await this.usersRepository.save(user);
    const { PasswordHash: _, ...safeUser } = saved;

    const access_token = await this.jwtService.signAsync({
      sub: saved.UserID,
      email: saved.Email,
    });

    return {
      message: 'User registered successfully',
      access_token,
      user: safeUser,
    };
  }

  async login(dto: LoginDto) {
    const emailNormalized = dto.Email.trim().toLowerCase();
    const user = await this.usersRepository.findOne({
      where: { Email: emailNormalized },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(
      dto.Password,
      user.PasswordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const access_token = await this.jwtService.signAsync({
      sub: user.UserID,
      email: user.Email,
    });

    const { PasswordHash: _, ...safeUser } = user;

    return {
      access_token,
      user: safeUser,
    };
  }

  async getProfile(userId: number) {
    const user = await this.usersRepository.findOne({
      where: { UserID: userId },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const { PasswordHash: _, ...safeUser } = user;
    return safeUser;
  }
}