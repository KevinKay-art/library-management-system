import { IsArray, IsInt, ArrayNotEmpty, ArrayUnique } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsInt({ each: true })
  bookIds: number[];
}