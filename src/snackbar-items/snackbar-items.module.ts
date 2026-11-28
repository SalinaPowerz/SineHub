import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SnackbarItemsService } from './snackbar-items.service';
import { SnackbarItemsController } from './snackbar-items.controller';
import { SnackbarItem } from './entities/snackbar-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SnackbarItem])],
  controllers: [SnackbarItemsController],
  providers: [SnackbarItemsService],
  exports: [TypeOrmModule],
})
export class SnackbarItemsModule {}