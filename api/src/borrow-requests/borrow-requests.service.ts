
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { BorrowStatus, Prisma } from '@prisma/client';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  private readonly fineRatePerDay = 10;

  constructor(private readonly prisma: PrismaService) {}

  // CREATE a borrowing request
  async create(userId: number, data: CreateBorrowRequestDto) {
    return this.prisma.$transaction(async (tx) => {
      const books = await tx.book.findMany({
        where: { id: { in: data.bookIds } },
      });

      if (books.length !== data.bookIds.length) {
        throw new NotFoundException('One or more books were not found');
      }

      for (const book of books) {
        if (book.availableCopies < 1) {
          throw new BadRequestException(
            `Book "${book.title}" is currently unavailable`,
          );
        }
      }

      const request = await tx.borrowRequest.create({
        data: {
          userId,
          items: {
            create: data.bookIds.map((bookId) => ({ bookId })),
          },
        },
        include: {
          items: { include: { book: true } },
        },
      });

      return request;
    });
  }

  // FIND all requests belonging to a user
  async findMyRequests(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        items: { include: { book: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // FIND all borrowing requests (librarian)
  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        items: { include: { book: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // FIND one request

async findOne(id: number, userId?: number, isLibrarian = false) {
  const request = await this.prisma.borrowRequest.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      items: { include: { book: true } },
    },
  });

  if (!request) {
    throw new NotFoundException(
      `Borrow request with ID ${id} not found`,
    );
  }

  if (!isLibrarian && request.userId !== userId) {
    throw new ForbiddenException(
      'You cannot view another user’s borrowing request',
    );
  }

  return request;
}

  // APPROVE a borrowing request
  async approve(id: number) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.borrowRequest.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!request) {
        throw new NotFoundException('Borrow request not found');
      }

      if (request.status !== BorrowStatus.PENDING) {
        throw new BadRequestException(
          'Only pending requests can be approved',
        );
      }

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);

      for (const item of request.items) {
        const result = await tx.book.updateMany({
          where: {
            id: item.bookId,
            availableCopies: { gt: 0 },
          },
          data: { availableCopies: { decrement: 1 } },
        });

        if (result.count === 0) {
          throw new BadRequestException(
            `Book ID ${item.bookId} is no longer available`,
          );
        }
      }

      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: BorrowStatus.BORROWED,
          dueDate,
        },
        include: { items: { include: { book: true } } },
      });
    });
  }

  // REJECT a borrowing request
 async reject(id: number) {
  const request = await this.prisma.borrowRequest.findUnique({
    where: { id },
  });

  if (!request) {
    throw new NotFoundException('Borrow request not found');
  }

  if (request.status !== BorrowStatus.PENDING) {
    throw new BadRequestException(
      'Only pending requests can be rejected',
    );
  }

  return this.prisma.borrowRequest.update({
    where: { id },
    data: { status: BorrowStatus.REJECTED },
  });
}

  // RETURN borrowed books and calculate fines
  async returnBooks(id: number, userId: number, isLibrarian = false) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.borrowRequest.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!request) {
        throw new NotFoundException('Borrow request not found');
      }

      if (!isLibrarian && request.userId !== userId) {
        throw new ForbiddenException(
          'You cannot return another user’s books',
        );
      }

      if (request.status !== BorrowStatus.BORROWED || !request.dueDate) {
        throw new BadRequestException(
          'This request is not currently borrowed',
        );
      }

      const returnDate = new Date();

      const fine = calculateFine(
        request.dueDate,
        returnDate,
        this.fineRatePerDay,
      );

      for (const item of request.items) {
        await tx.book.update({
          where: { id: item.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: BorrowStatus.RETURNED,
          returnDate,
          fineAmount: new Prisma.Decimal(fine),
        },
        include: { items: { include: { book: true } } },
      });
    });
  }
  async updateStatus(id: number, status: BorrowStatus) {
  switch (status) {
    case BorrowStatus.BORROWED:
      return this.approve(id);

    case BorrowStatus.REJECTED:
      return this.reject(id);

    case BorrowStatus.RETURNED:
      return this.returnBooks(id, 0, true);

    default:
      throw new BadRequestException(
        'Invalid status update. Use BORROWED, REJECTED, or RETURNED.',
      );
  }
}
}
