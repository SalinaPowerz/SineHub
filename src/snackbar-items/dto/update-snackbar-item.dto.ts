import { PartialType } from '@nestjs/mapped-types';
import { CreateSnackbarItemDto } from './create-snackbar-item.dto';

export class UpdateSnackbarItemDto extends PartialType(CreateSnackbarItemDto) {}
