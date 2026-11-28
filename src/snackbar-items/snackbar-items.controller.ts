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
import { SnackbarItemsService } from './snackbar-items.service';
import { CreateSnackbarItemDto } from './dto/create-snackbar-item.dto';
import { UpdateSnackbarItemDto } from './dto/update-snackbar-item.dto';
import { ListSnackbarItemsQueryDto } from './dto/list-snackbar-items-query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('snackbar-items')
export class SnackbarItemsController {
  constructor(private readonly service: SnackbarItemsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  create(@Body() dto: CreateSnackbarItemDto) {
    return this.service.create(dto);
  }

  // PUBLIC
  @Get()
  findAll(@Query() query: ListSnackbarItemsQueryDto) {
    return this.service.findAll(query);
  }

  // PUBLIC
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSnackbarItemDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
