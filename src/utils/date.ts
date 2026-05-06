/**
 * Format date to string
 */
export function formatDate(date: Date, format: string = 'YYYY-MM-DD HH:mm:ss'): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

/**
 * Get shift time range based on shift type
 */
export function getShiftTimeRange(shiftType: string): { start: Date; end: Date } {
  const now = new Date();
  let start: Date;
  let end: Date;

  switch (shiftType) {
    case 'day':
      // Day shift: 08:00 - 16:00
      start = new Date(now);
      start.setHours(8, 0, 0, 0);
      end = new Date(now);
      end.setHours(16, 0, 0, 0);
      break;
    case 'night':
      // Night shift: 20:00 - 08:00 (next day)
      start = new Date(now);
      start.setHours(20, 0, 0, 0);
      end = new Date(now);
      end.setDate(end.getDate() + 1);
      end.setHours(8, 0, 0, 0);
      break;
    case 'evening':
      // Evening shift: 16:00 - 20:00
      start = new Date(now);
      start.setHours(16, 0, 0, 0);
      end = new Date(now);
      end.setHours(20, 0, 0, 0);
      break;
    default:
      start = new Date(now);
      start.setHours(0, 0, 0, 0);
      end = new Date(now);
      end.setHours(23, 59, 59, 999);
  }

  return { start, end };
}

/**
 * Check if a date is today
 */
export function isToday(date: Date): boolean {
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

/**
 * Parse ISO date string
 */
export function parseDate(dateStr: string): Date {
  return new Date(dateStr);
}