
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (ratePerDay < 0) {
    throw new Error('Fine rate cannot be negative');
  }

  const millisecondsPerDay = 24 * 60 * 60 * 1000;

  const dueDay = Date.UTC(
    dueDate.getUTCFullYear(),
    dueDate.getUTCMonth(),
    dueDate.getUTCDate(),
  );

  const returnedDay = Date.UTC(
    returnDate.getUTCFullYear(),
    returnDate.getUTCMonth(),
    returnDate.getUTCDate(),
  );

  const daysLate = Math.max(
    0,
    Math.ceil((returnedDay - dueDay) / millisecondsPerDay),
  );

  return daysLate * ratePerDay;
}
