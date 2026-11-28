import { ForbiddenException } from '@nestjs/common';
import { AuthUser } from '../decorators/current-user.decorator';

/** 403 unless the caller owns the resource or is an admin. */
export function assertOwnerOrAdmin(user: AuthUser, ownerId: number) {
  if (user.role !== 'admin' && user.userId !== ownerId) {
    throw new ForbiddenException('You do not have access to this resource');
  }
}
