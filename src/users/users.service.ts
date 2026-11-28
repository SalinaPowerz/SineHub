import {
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { assertOwnerOrAdmin } from '../common/utils/ownership';
import { Paginated, pageMeta } from '../common/utils/paginated';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  /**
   * Registers a customer account. There is no SMTP server in this prototype, so
   * the "verification email" is logged to the console and (outside production)
   * the token is also returned so it can be tested from Postman.
   */
  async create(dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.usersRepository.findOne({ where: { Email: email } });
    if (existing) throw new ConflictException('Email is already registered');

    const verificationToken = randomBytes(32).toString('hex');
    const user = this.usersRepository.create({
      FirstName: dto.firstName,
      LastName: dto.lastName,
      Email: email,
      PasswordHash: await bcrypt.hash(dto.password, 10),
      IsVerified: false,
      Role: 'customer', // never taken from the request body
      VerificationToken: verificationToken,
    });
    const saved = await this.usersRepository.save(user);
    this.logger.log(`[mock email] verification token for ${email}: ${verificationToken}`);

    const safe = await this.usersRepository.findOneByOrFail({ UserID: saved.UserID });
    return {
      user: safe,
      verificationToken:
        process.env.NODE_ENV === 'production' ? undefined : verificationToken,
    };
  }

  async verifyEmail(token: string) {
    const user = await this.usersRepository.findOne({
      where: { VerificationToken: token },
    });
    if (!user) throw new BadRequestException('Invalid or expired verification token');
    await this.usersRepository.update(
      { UserID: user.UserID },
      { IsVerified: true, VerificationToken: null },
    );
    return this.usersRepository.findOneByOrFail({ UserID: user.UserID });
  }

  async findAll(page: number, limit: number) {
    const [items, total] = await this.usersRepository.findAndCount({
      order: { UserID: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return new Paginated(items, pageMeta(page, limit, total));
  }

  async findOne(actor: AuthUser, id: number) {
    assertOwnerOrAdmin(actor, id);
    const user = await this.usersRepository.findOne({ where: { UserID: id } });
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return user;
  }

  async update(actor: AuthUser, id: number, dto: UpdateUserDto) {
    assertOwnerOrAdmin(actor, id);
    if (
      actor.role !== 'admin' &&
      (dto.role !== undefined || dto.isVerified !== undefined)
    ) {
      throw new ForbiddenException('Only admins can change role or verification');
    }

    const user = await this.usersRepository.findOne({ where: { UserID: id } });
    if (!user) throw new NotFoundException(`User #${id} not found`);

    if (dto.email !== undefined) {
      const email = dto.email.trim().toLowerCase();
      if (email !== user.Email) {
        const owner = await this.usersRepository.findOne({ where: { Email: email } });
        if (owner) throw new ConflictException('Email is already in use');
        user.Email = email;
        user.IsVerified = false; // new address must be verified again
        user.VerificationToken = randomBytes(32).toString('hex');
        this.logger.log(`[mock email] verification token for ${email}: ${user.VerificationToken}`);
      }
    }
    if (dto.firstName !== undefined) user.FirstName = dto.firstName;
    if (dto.lastName !== undefined) user.LastName = dto.lastName;
    if (dto.password) user.PasswordHash = await bcrypt.hash(dto.password, 10);
    if (dto.role !== undefined) user.Role = dto.role;
    if (dto.isVerified !== undefined) {
      user.IsVerified = dto.isVerified;
      if (dto.isVerified) user.VerificationToken = null;
    }

    await this.usersRepository.save(user);
    return this.usersRepository.findOneByOrFail({ UserID: id });
  }

  async remove(actor: AuthUser, id: number) {
    assertOwnerOrAdmin(actor, id);
    const user = await this.usersRepository.findOne({ where: { UserID: id } });
    if (!user) throw new NotFoundException(`User #${id} not found`);
    await this.usersRepository.remove(user);
  }
}
