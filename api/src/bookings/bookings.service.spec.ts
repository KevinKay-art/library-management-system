import { jest } from '@jest/globals';
import { ConflictException } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingStatus } from '@prisma/client';

describe('BookingsService', () => {
  const prisma = {
    space: {
      findUnique: jest.fn(),
    },
    booking: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  };

  const service = new BookingsService(prisma as any);

  const bookingData = {
    spaceId: 1,
    startAt: '2026-12-05T10:00:00.000Z',
    endAt: '2026-12-05T12:00:00.000Z',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Study Room' });
  });

  it('rejects a booking when the space is already booked during that time', async () => {
    prisma.booking.findFirst.mockResolvedValue({
      id: 10,
      status: BookingStatus.CONFIRMED,
    });

    await expect(
      service.create(1, bookingData),
    ).rejects.toThrow(ConflictException);

    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it('creates a booking when there is no scheduling conflict', async () => {
    prisma.booking.findFirst.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue({
      id: 11,
      ...bookingData,
    });

    const result = await service.create(1, bookingData);

    expect(result.id).toBe(11);
    expect(prisma.booking.create).toHaveBeenCalledTimes(1);
  });
});
