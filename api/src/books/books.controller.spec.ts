import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';

describe('BooksController', () => {
  let controller: BooksController;

  const mockBooksService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [
        { provide: BooksService, useValue: mockBooksService },
      ],
    }).compile();

    controller = module.get<BooksController>(BooksController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all books with default genre', () => {
    const books = [{ id: 1, title: 'Clean Code' }];
    mockBooksService.findAll.mockReturnValue(books);

    expect(controller.findAll(0)).toEqual(books);
   expect(mockBooksService.findAll).toHaveBeenCalledWith(
  undefined, undefined, undefined, undefined,
);
  });

  it('should pass search, genre and pagination filters', () => {
    controller.findAll(2, 'Clean Code', 2, 5);

    expect(mockBooksService.findAll).toHaveBeenCalledWith(
      2, 'Clean Code', 2, 5,
    );
  });

  it('should return a book by ID', () => {
    const book = { id: 1, title: 'Clean Code' };
    mockBooksService.findOne.mockReturnValue(book);

    expect(controller.findOne(1)).toEqual(book);
    expect(mockBooksService.findOne).toHaveBeenCalledWith(1);
  });

  it('should create a book', () => {
    const dto = { title: 'New Book' } as any;
    mockBooksService.create.mockReturnValue(dto);

    expect(controller.create(dto)).toEqual(dto);
    expect(mockBooksService.create).toHaveBeenCalledWith(dto);
  });

  it('should update a book by ID', () => {
    const dto = { title: 'Updated Book' } as any;
    controller.update(1, dto);

    expect(mockBooksService.update).toHaveBeenCalledWith(1, dto);
  });

  it('should delete a book by ID', () => {
    controller.remove(1);

    expect(mockBooksService.remove).toHaveBeenCalledWith(1);
  });
});