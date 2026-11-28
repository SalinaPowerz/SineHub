import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, MoreThan, Repository } from 'typeorm';
import { SnackbarItem } from './entities/snackbar-item.entity';
import { CreateSnackbarItemDto } from './dto/create-snackbar-item.dto';
import { UpdateSnackbarItemDto } from './dto/update-snackbar-item.dto';
import { ListSnackbarItemsQueryDto } from './dto/list-snackbar-items-query.dto';
import { Paginated, pageMeta } from '../common/utils/paginated';

@Injectable()
export class SnackbarItemsService {
  constructor(
    @InjectRepository(SnackbarItem)
    private readonly repo: Repository<SnackbarItem>,
  ) {}

  create(dto: CreateSnackbarItemDto) {
    return this.repo.save(
      this.repo.create({
        ItemName: dto.itemName,
        Category: dto.category,
        Price: dto.price,
        StockQuantity: dto.stockQuantity ?? 0,
      }),
    );
  }

  async findAll(query: ListSnackbarItemsQueryDto) {
    const where: FindOptionsWhere<SnackbarItem> = {};
    if (query.category) where.Category = query.category;
    if (query.inStock) where.StockQuantity = MoreThan(0);
    const [items, total] = await this.repo.findAndCount({
      where,
      order: { ItemID: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return new Paginated(items, pageMeta(query.page, query.limit, total));
  }

  async findOne(id: number) {
    const item = await this.repo.findOne({ where: { ItemID: id } });
    if (!item) throw new NotFoundException(`Snackbar item #${id} not found`);
    return item;
  }

  async update(id: number, dto: UpdateSnackbarItemDto) {
    const item = await this.findOne(id);
    if (dto.itemName !== undefined) item.ItemName = dto.itemName;
    if (dto.category !== undefined) item.Category = dto.category;
    if (dto.price !== undefined) item.Price = dto.price;
    if (dto.stockQuantity !== undefined) item.StockQuantity = dto.stockQuantity;
    return this.repo.save(item);
  }

  async remove(id: number) {
    const item = await this.findOne(id);
    await this.repo.remove(item);
  }
}
