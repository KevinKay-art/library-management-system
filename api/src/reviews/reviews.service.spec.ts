import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ReviewsService', () => {
  let service: ReviewsService;

  const mockPrisma = {
    book: {
      findUnique: jest.fn(),
    },
    review: {
      findUnique: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  describe('create', () => {
    it('should create a review with a valid rating', async () => {
      mockPrisma.book.findUnique.mockResolvedValue({ id: 1 });
      mockPrisma.review.findUnique.mockResolvedValue(null);
      mockPrisma.review.create.mockResolvedValue({
        id: 1,
        userId: 3,
        bookId: 1,
        rating: 5,
        comment: 'Excellent book',
      });

      const result = await service.create(
        3,
        1,
        5,
        'Excellent book',
      );

      expect(result.rating).toBe(5);
      expect(mockPrisma.review.create).toHaveBeenCalled();
    });

    it('should reject ratings below 1', async () => {
      await expect(
        service.create(3, 1, 0),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject ratings above 5', async () => {
      await expect(
        service.create(3, 1, 6),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject reviews for books that do not exist', async () => {
      mockPrisma.book.findUnique.mockResolvedValue(null);

      await expect(
        service.create(3, 99, 5),
      ).rejects.toThrow(NotFoundException);
    });

    it('should prevent a user from reviewing the same book twice', async () => {
      mockPrisma.book.findUnique.mockResolvedValue({ id: 1 });
      mockPrisma.review.findUnique.mockResolvedValue({ id: 1 });

      await expect(
        service.create(3, 1, 5),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should delete a review owned by the user', async () => {
      mockPrisma.review.findUnique.mockResolvedValue({
        id: 1,
        userId: 3,
      });
      mockPrisma.review.delete.mockResolvedValue({ id: 1 });

      const result = await service.remove(1, 3);

      expect(result.id).toBe(1);
      expect(mockPrisma.review.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should prevent a user from deleting another user review', async () => {
      mockPrisma.review.findUnique.mockResolvedValue({
        id: 1,
        userId: 4,
      });

      await expect(
        service.remove(1, 3),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
