
import { jest } from '@jest/globals';
import {
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service';

describe('BorrowRequestsService', () => {
  const tx = {
    book: {
      findMany: jest.fn(),
      updateMany: jest.fn(),
      update: jest.fn(),
    },
    borrowRequest: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  const prisma = {
    $transaction: jest.fn(async (callback: any) => callback(tx)),
   borrowRequest: {
  findUnique: jest.fn(),
  update: jest.fn(),
},
  };

  const service = new BorrowRequestsService(prisma as any);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a borrowing request when books are available', async () => {
    tx.book.findMany.mockResolvedValue([
      { id: 1, title: 'Clean Code', availableCopies: 2 },
    ] as any);

    tx.borrowRequest.create.mockResolvedValue({
      id: 1,
      userId: 5,
    } as any);

    const result = await service.create(5, { bookIds: [1] } as any);

    expect(result.id).toBe(1);
    expect(tx.borrowRequest.create).toHaveBeenCalledTimes(1);
  });

  it('rejects a request when a book does not exist', async () => {
    tx.book.findMany.mockResolvedValue([] as any);

    await expect(
      service.create(5, { bookIds: [1] } as any),
    ).rejects.toThrow(NotFoundException);

    expect(tx.borrowRequest.create).not.toHaveBeenCalled();
  });

  it('rejects a request when a book has no available copies', async () => {
    tx.book.findMany.mockResolvedValue([
      { id: 1, title: 'Clean Code', availableCopies: 0 },
    ] as any);

    await expect(
      service.create(5, { bookIds: [1] } as any),
    ).rejects.toThrow(BadRequestException);

    expect(tx.borrowRequest.create).not.toHaveBeenCalled();
  });

  it('prevents a user from viewing another user request', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      userId: 99,
    } as any);

    await expect(
      service.findOne(1, 5, false),
    ).rejects.toThrow(ForbiddenException);
  });

  it('approves a pending request and reduces available copies', async () => {
    tx.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: BorrowStatus.PENDING,
      items: [{ bookId: 1 }],
    } as any);

    tx.book.updateMany.mockResolvedValue({ count: 1 } as any);

    tx.borrowRequest.update.mockResolvedValue({
      id: 1,
      status: BorrowStatus.BORROWED,
    } as any);

    const result = await service.approve(1);

    expect(result.status).toBe(BorrowStatus.BORROWED);
    expect(tx.book.updateMany).toHaveBeenCalledTimes(1);
    expect(tx.borrowRequest.update).toHaveBeenCalledTimes(1);
  });

  it('rejects approval when a book is no longer available', async () => {
    tx.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: BorrowStatus.PENDING,
      items: [{ bookId: 1 }],
    } as any);

    tx.book.updateMany.mockResolvedValue({ count: 0 } as any);

    await expect(service.approve(1)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects a pending borrowing request', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      status: BorrowStatus.PENDING,
    } as any);

    prisma.borrowRequest.update.mockResolvedValue({
      id: 1,
      status: BorrowStatus.REJECTED,
    } as any);

    const result = await service.reject(1);

    expect(result.status).toBe(BorrowStatus.REJECTED);
  });

  it('returns borrowed books and records a fine', async () => {
    tx.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      userId: 5,
      status: BorrowStatus.BORROWED,
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      items: [{ bookId: 1 }],
    } as any);

    tx.book.update.mockResolvedValue({ id: 1 } as any);

    tx.borrowRequest.update.mockResolvedValue({
      id: 1,
      status: BorrowStatus.RETURNED,
    } as any);

    const result = await service.returnBooks(1, 5);

    expect(result.status).toBe(BorrowStatus.RETURNED);
    expect(tx.book.update).toHaveBeenCalledTimes(1);
    expect(tx.borrowRequest.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
        data: expect.objectContaining({
          status: BorrowStatus.RETURNED,
          fineAmount: expect.anything(),
        }),
      }),
    );
  });

  it('prevents a user from returning another user books', async () => {
    tx.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      userId: 99,
      status: BorrowStatus.BORROWED,
      dueDate: new Date(),
      items: [],
    } as any);

    await expect(
      service.returnBooks(1, 5),
    ).rejects.toThrow(ForbiddenException);
  });
});
