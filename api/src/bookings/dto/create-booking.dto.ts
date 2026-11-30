import {
  IsInt,
  IsDateString,
  Min,
} from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  @Min(1)
  spaceId: number;

  @IsDateString()
  startAt: string;

  @IsDateString()
  endAt: string;
}