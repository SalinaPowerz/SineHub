import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { SnackbarItemsService } from './snackbar-items.service';
import { CreateSnackbarItemDto } from './dto/create-snackbar-item.dto';
import { UpdateSnackbarItemDto } from './dto/update-snackbar-item.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('snackbar-items')
@UseGuards(JwtAuthGuard)
export class SnackbarItemsController {
  constructor(private readonly snackbarItemsService: SnackbarItemsService) {}

  @Post()
  create(@Body() createSnackbarItemDto: CreateSnackbarItemDto) {
    return this.snackbarItemsService.create(createSnackbarItemDto);
  }

  @Get()
  findAll() {
    return this.snackbarItemsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.snackbarItemsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSnackbarItemDto: UpdateSnackbarItemDto,
  ) {
    return this.snackbarItemsService.update(id, updateSnackbarItemDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.snackbarItemsService.remove(id);
  }
}