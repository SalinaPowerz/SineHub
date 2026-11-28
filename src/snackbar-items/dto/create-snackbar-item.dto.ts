import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateSnackbarItemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  ItemName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  Category: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  Price: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  StockQuantity?: number;
}