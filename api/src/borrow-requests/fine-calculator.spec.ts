import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-11-10T00:00:00.000Z');

  it('should return zero for an on-time return', () => {
    const returnDate = new Date('2026-11-10T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 50)).toBe(0);
  });

  it('should calculate fines for a late return', () => {
    const returnDate = new Date('2026-11-13T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 50)).toBe(150);
  });

  it('should return zero for an early return', () => {
    const returnDate = new Date('2026-11-08T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 50)).toBe(0);
  });

  it('should reject a negative fine rate', () => {
    const returnDate = new Date('2026-11-13T00:00:00.000Z');

    expect(() => calculateFine(dueDate, returnDate, -50))
      .toThrow('Fine rate cannot be negative');
  });

});