import { Test, TestingModule } from '@nestjs/testing';
import { SnackbarItemsService } from './snackbar-items.service';

describe('SnackbarItemsService', () => {
  let service: SnackbarItemsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SnackbarItemsService],
    }).compile();

    service = module.get<SnackbarItemsService>(SnackbarItemsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
