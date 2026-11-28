import { Test, TestingModule } from '@nestjs/testing';
import { SnackbarItemsController } from './snackbar-items.controller';
import { SnackbarItemsService } from './snackbar-items.service';

describe('SnackbarItemsController', () => {
  let controller: SnackbarItemsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SnackbarItemsController],
      providers: [SnackbarItemsService],
    }).compile();

    controller = module.get<SnackbarItemsController>(SnackbarItemsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
