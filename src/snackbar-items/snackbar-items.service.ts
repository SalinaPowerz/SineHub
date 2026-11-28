import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SnackbarItem } from './entities/snackbar-item.entity';
import { CreateSnackbarItemDto } from './dto/create-snackbar-item.dto';
import { UpdateSnackbarItemDto } from './dto/update-snackbar-item.dto';

@Injectable()
export class SnackbarItemsService {
  constructor(
    @InjectRepository(SnackbarItem)
    private readonly snackbarItemsRepository: Repository<SnackbarItem>,
  ) {}

  async create(createSnackbarItemDto: CreateSnackbarItemDto) {
    const item = this.snackbarItemsRepository.create({
      ItemName: createSnackbarItemDto.ItemName,
      Category: createSnackbarItemDto.Category,
      Price: createSnackbarItemDto.Price,
      StockQuantity: createSnackbarItemDto.StockQuantity ?? 0,
    });
    return this.snackbarItemsRepository.save(item);
  }

  async findAll() {
    return this.snackbarItemsRepository.find({
      order: { ItemID: 'ASC' },
    });
  }

  async findOne(id: number) {
    const item = await this.snackbarItemsRepository.findOne({
      where: { ItemID: id },
    });
    if (!item) {
      throw new NotFoundException(`Snackbar item #${id} not found`);
    }
    return item;
  }

  async update(id: number, updateSnackbarItemDto: UpdateSnackbarItemDto) {
    const item = await this.snackbarItemsRepository.findOne({
      where: { ItemID: id },
    });
    if (!item) {
      throw new NotFoundException(`Snackbar item #${id} not found`);
    }

    Object.assign(item, updateSnackbarItemDto);
    return this.snackbarItemsRepository.save(item);
  }

  async remove(id: number) {
    const item = await this.snackbarItemsRepository.findOne({
      where: { ItemID: id },
    });
    if (!item) {
      throw new NotFoundException(`Snackbar item #${id} not found`);
    }

    await this.snackbarItemsRepository.remove(item);
    return { deleted: true, ItemID: id };
  }
}