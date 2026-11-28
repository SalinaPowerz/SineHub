import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private sign(user: Pick<User, 'UserID' | 'Email' | 'Role'>) {
    return this.jwtService.signAsync({
      sub: user.UserID,
      email: user.Email,
      role: user.Role,
    });
  }

  async register(dto: RegisterDto) {
    const { user, verificationToken } = await this.usersService.create(dto);
    return {
      accessToken: await this.sign(user),
      user,
      ...(verificationToken ? { verificationToken } : {}),
    };
  }

  async login(dto: LoginDto) {
    // PasswordHash is select:false, so it must be requested explicitly here.
    const found = await this.usersRepository
      .createQueryBuilder('u')
      .addSelect('u.PasswordHash')
      .where('u.Email = :email', { email: dto.email.trim().toLowerCase() })
      .getOne();

    const ok = found && (await bcrypt.compare(dto.password, found.PasswordHash));
    if (!found || !ok) throw new UnauthorizedException('Invalid email or password');

    const user = await this.usersRepository.findOneByOrFail({ UserID: found.UserID });
    return { accessToken: await this.sign(user), user };
  }

  async getProfile(userId: number) {
    const user = await this.usersRepository.findOne({ where: { UserID: userId } });
    if (!user) throw new UnauthorizedException('User not found');
    return user;
  }

  verifyEmail(token: string) {
    return this.usersService.verifyEmail(token);
  }
}
