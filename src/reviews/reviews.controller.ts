import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ListReviewsQueryDto } from './dto/list-reviews-query.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  AuthUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // AUTHENTICATED - reviewer comes from the token
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateReviewDto) {
    return this.reviewsService.create(user, dto);
  }

  // PUBLIC
  @Get()
  findAll(@Query() query: ListReviewsQueryDto) {
    return this.reviewsService.findAll(query);
  }

  // PUBLIC
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reviewsService.findOne(id);
  }

  // AUTHENTICATED (owner or admin)
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReviewDto,
  ) {
    return this.reviewsService.update(user, id, dto);
  }

  // AUTHENTICATED (owner or admin)
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.reviewsService.remove(user, id);
  }
}

/** GET /api/v1/movies/:movieId/reviews  (endpoint #15 in the spec) */
@Controller('movies/:movieId/reviews')
export class MovieReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // PUBLIC
  @Get()
  findByMovie(
    @Param('movieId', ParseIntPipe) movieId: number,
    @Query() query: PaginationQueryDto,
  ) {
    return this.reviewsService.findByMovie(movieId, query);
  }
}
