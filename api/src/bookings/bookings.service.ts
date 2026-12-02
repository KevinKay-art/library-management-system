import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, data: CreateBookingDto) {
    const startAt = new Date(data.startAt);
    const endAt = new Date(data.endAt);

    if (endAt <= startAt) {
      throw new BadRequestException(
        'Booking end time must be after start time',
      );
    }

    const space = await this.prisma.space.findUnique({
      where: { id: data.spaceId },
    });

    if (!space) {
      throw new NotFoundException('Space not found');
    }

    const conflictingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: data.spaceId,
        status: {
          in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
        },
        startAt: { lt: endAt },
        endAt: { gt: startAt },
      },
    });

    if (conflictingBooking) {
      throw new ConflictException(
        'This space is already booked during the selected time',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: data.spaceId,
        startAt,
        endAt,
      },
      include: {
        space: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
