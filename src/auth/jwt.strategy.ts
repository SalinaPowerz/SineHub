import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { AuthUser } from '../common/decorators/current-user.decorator';

export interface JwtPayload {
  sub: number;
  email: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // Role is re-read from the DB so demoted/deleted users lose access at once.
  async validate(payload: JwtPayload): Promise<AuthUser> {
    const user = await this.usersRepository.findOne({
      where: { UserID: payload.sub },
    });
    if (!user) throw new UnauthorizedException('User no longer exists');
    return { userId: user.UserID, email: user.Email, role: user.Role };
  }
}
