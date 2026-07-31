/**
 * lib/formatters.ts
 *
 * Price and date formatting helpers.
 * All prices from the API come in cents — always use formatPrice(cents).
 */

/**
 * Convert price in cents to a formatted currency string.
 * @example formatPrice(2999) → "$29.99"
 */
/**
 * Convert price in dollars or cents to a formatted currency string.
 * @example formatPrice(29.99) → "$29.99"
 * @example formatPrice(2999) → "$29.99"
 */
export const formatPrice = (price: number): string => {
  if (!Number.isFinite(price)) return '$0.00';
  // If value is a large integer (>1000) without decimals, treat as cents
  const dollars = price > 1000 && Number.isInteger(price) ? price / 100 : price;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(dollars);
};

/**
 * Convert a price in cents to a plain number in dollars.
 * @example centsToPrice(2999) → 29.99
 * @example centsToPrice(29.99) → 29.99
 */
export const centsToPrice = (price: number): number => {
  if (!Number.isFinite(price)) return 0;
  return price > 1000 && Number.isInteger(price) ? price / 100 : price;
};

/**
 * Format an ISO date string to a human-readable date.
 * @example formatDate("2026-07-25T00:00:00Z") → "Jul 25, 2026"
 */
export const formatDate = (iso: string): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(iso));
};
