
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';

describe('UsersController', () => {
  let controller: UsersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('returns the authenticated user profile', () => {
    const user = {
      userId: 1,
      email: 'patron@library.com',
      role: 'PATRON',
    };

    const result = controller.getProfile({ user } as any);

    expect(result).toEqual(user);
  });

  it('returns the librarian profile with the correct role', () => {
    const user = {
      userId: 2,
      email: 'librarian@library.com',
      role: 'LIBRARIAN',
    };

    const result = controller.getProfile({ user } as any);

    expect(result).toEqual(user);
    expect(result.role).toBe('LIBRARIAN');
  });

  it('does not expose additional user information', () => {
    const user = {
      userId: 3,
      email: 'member@library.com',
      role: 'PATRON',
    };

    const result = controller.getProfile({ user } as any);

    expect(result).not.toHaveProperty('password');
    expect(result).not.toHaveProperty('passwordHash');
  });
});
