
import { jest } from '@jest/globals';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { BooksService } from './books.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BooksService', () => {
  let service: BooksService;

  const mockPrismaService = {
    book: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    borrowRequestItem: {
      count: jest.fn(),
    },
    review: {
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  it('creates a book with the correct available copies', async () => {
    mockPrismaService.book.create.mockResolvedValue({
      id: 1,
      title: 'Clean Code',
      totalCopies: 5,
      availableCopies: 5,
    } as any);

    const result = await service.create({
      title: 'Clean Code',
      author: 'Robert C. Martin',
      totalCopies: 5,
      genreId: 4,
    } as any);

    expect(result.id).toBe(1);
    expect(mockPrismaService.book.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          totalCopies: 5,
          availableCopies: 5,
        }),
      }),
    );
  });

  it('returns books with pagination information', async () => {
    mockPrismaService.book.findMany.mockResolvedValue([
      { id: 1, title: 'Clean Code' },
    ] as any);
    mockPrismaService.book.count.mockResolvedValue(1 as never);

    const result = await service.findAll(undefined, undefined, 1, 10);

    expect(result.data).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(result.totalPages).toBe(1);
  });

  it('filters books by genre and search term', async () => {
    mockPrismaService.book.findMany.mockResolvedValue([] as any);
    mockPrismaService.book.count.mockResolvedValue(0 as never);

    await service.findAll(4, 'Clean', 1, 10);

    expect(mockPrismaService.book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          genreId: 4,
          OR: expect.any(Array),
        }),
      }),
    );
  });

  it('retrieves a book by ID', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue({
      id: 1,
      title: 'Clean Code',
    } as any);

    const result = await service.findOne(1);

    expect(result.title).toBe('Clean Code');
  });

  it('throws an error when a book does not exist', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('updates book details', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue({
      id: 1,
      totalCopies: 5,
      availableCopies: 3,
    } as any);

    mockPrismaService.book.update.mockResolvedValue({
      id: 1,
      title: 'Updated Title',
    } as any);

    const result = await service.update(1, {
      title: 'Updated Title',
    } as any);

    expect(result.title).toBe('Updated Title');
    expect(mockPrismaService.book.update).toHaveBeenCalledTimes(1);
  });

  it('prevents reducing total copies below borrowed copies', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue({
      id: 1,
      totalCopies: 5,
      availableCopies: 2,
    } as any);

    await expect(
      service.update(1, { totalCopies: 2 } as any),
    ).rejects.toThrow(BadRequestException);

    expect(mockPrismaService.book.update).not.toHaveBeenCalled();
  });

  it('deletes a book without borrowing history or reviews', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue({
      id: 1,
    } as any);
    mockPrismaService.borrowRequestItem.count.mockResolvedValue(0 as never);
    mockPrismaService.review.count.mockResolvedValue(0 as never);
    mockPrismaService.book.delete.mockResolvedValue({
      id: 1,
    } as any);

    const result = await service.remove(1);

    expect(result.id).toBe(1);
    expect(mockPrismaService.book.delete).toHaveBeenCalledTimes(1);
  });

  it('prevents deleting a book with borrowing history', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue({
      id: 1,
    } as any);
    mockPrismaService.borrowRequestItem.count.mockResolvedValue(1 as never);
    mockPrismaService.review.count.mockResolvedValue(0 as never);

    await expect(service.remove(1)).rejects.toThrow(ConflictException);

    expect(mockPrismaService.book.delete).not.toHaveBeenCalled();
  });

  it('prevents deleting a book that has reviews', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue({
      id: 1,
    } as any);
    mockPrismaService.borrowRequestItem.count.mockResolvedValue(0 as never);
    mockPrismaService.review.count.mockResolvedValue(1 as never);

    await expect(service.remove(1)).rejects.toThrow(ConflictException);

    expect(mockPrismaService.book.delete).not.toHaveBeenCalled();
  });
});
