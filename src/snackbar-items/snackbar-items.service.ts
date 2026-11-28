import { Injectable } from '@nestjs/common';
import { CreateSnackbarItemDto } from './dto/create-snackbar-item.dto';
import { UpdateSnackbarItemDto } from './dto/update-snackbar-item.dto';

@Injectable()
export class SnackbarItemsService {
  create(createSnackbarItemDto: CreateSnackbarItemDto) {
    return 'This action adds a new snackbarItem';
  }

  findAll() {
    return `This action returns all snackbarItems`;
  }

  findOne(id: number) {
    return `This action returns a #${id} snackbarItem`;
  }

  update(id: number, updateSnackbarItemDto: UpdateSnackbarItemDto) {
    return `This action updates a #${id} snackbarItem`;
  }

  remove(id: number) {
    return `This action removes a #${id} snackbarItem`;
  }
}
