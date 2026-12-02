import { jest } from '@jest/globals';
import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const reflector = {
    getAllAndOverride: jest.fn(),
  };

  const guard = new RolesGuard(reflector as unknown as Reflector);

  const createContext = (user: any) => ({
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  }) as any;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('allows a librarian to access librarian-only routes', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.LIBRARIAN]);

    expect(
      guard.canActivate(createContext({ role: Role.LIBRARIAN })),
    ).toBe(true);
  });

  it('rejects a patron from librarian-only routes', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.LIBRARIAN]);

    expect(() =>
      guard.canActivate(createContext({ role: Role.PATRON })),
    ).toThrow(ForbiddenException);
  });

  it('allows access when no role restriction is configured', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    expect(guard.canActivate(createContext(null))).toBe(true);
  });
});
