import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { SnackbarItemsService } from './snackbar-items.service';
import { CreateSnackbarItemDto } from './dto/create-snackbar-item.dto';
import { UpdateSnackbarItemDto } from './dto/update-snackbar-item.dto';

@Controller('snackbar-items')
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
  findOne(@Param('id') id: string) {
    return this.snackbarItemsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSnackbarItemDto: UpdateSnackbarItemDto) {
    return this.snackbarItemsService.update(+id, updateSnackbarItemDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.snackbarItemsService.remove(+id);
  }
}
