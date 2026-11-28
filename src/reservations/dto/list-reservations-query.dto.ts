import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class ListReservationsQueryDto extends PaginationQueryDto {
  /** Admin only - customers are always limited to their own reservations. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  showtimeId?: number;

  @IsOptional()
  @IsIn(['confirmed', 'cancelled', 'pending'])
  status?: string;
}
