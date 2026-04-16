// ============================================================
// Formatting Utilities
// ============================================================

/**
 * Format a price in EUR with correct locale
 */
export function formatPrice(amount: number, currency = 'EUR', locale = 'nl-NL'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Format a date relative to now (e.g., "2 uur geleden", "gisteren")
 */
export function formatRelativeDate(date: Date | string): string {
  const now = new Date();
  const d = typeof date === 'string' ? new Date(date) : date;
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'Zojuist';
  if (diffMin < 60) return `${diffMin} min geleden`;
  if (diffHours < 24) return `${diffHours} uur geleden`;
  if (diffDays === 1) return 'Gisteren';
  if (diffDays < 7) return `${diffDays} dagen geleden`;

  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Format a date for display
 */
export function formatDate(date: Date | string, format: 'short' | 'medium' | 'long' = 'medium'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const options: Intl.DateTimeFormatOptions = {
    short: { day: 'numeric', month: 'numeric' },
    medium: { day: 'numeric', month: 'short', year: 'numeric' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  }[format];

  return d.toLocaleDateString('nl-NL', options);
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Get initials from a name (e.g., "Jan de Vries" → "JV")
 */
export function getInitials(name: string, maxChars = 2): string {
  return name
    .split(' ')
    .filter((word) => word.length > 0 && word[0] === word[0].toUpperCase())
    .map((word) => word[0])
    .slice(0, maxChars)
    .join('');
}

// ============================================================
// Validation Utilities
// ============================================================

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return /^[+]?[\d\s-()]{8,}$/.test(phone);
}

// ============================================================
// Platform Utilities
// ============================================================

import { Platform, Dimensions } from 'react-native';

export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';

export function screenWidth(): number {
  return Dimensions.get('window').width;
}

export function screenHeight(): number {
  return Dimensions.get('window').height;
}

export function isSmallScreen(): boolean {
  return screenWidth() < 375;
}

export function isTablet(): boolean {
  return screenWidth() >= 768;
}

// ============================================================
// Async Utilities
// ============================================================

/**
 * Sleep for a given number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Debounce a function
 */
export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
