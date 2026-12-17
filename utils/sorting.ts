export type Direction = 'asc' | 'desc';

/** A sorted copy of product names, compared the way a shop customer would read them (case-insensitive). */
export function sortedNames(names: string[], direction: Direction): string[] {
  const sorted = [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
  return direction === 'asc' ? sorted : sorted.reverse();
}

/** A sorted copy of prices. */
export function sortedPrices(prices: number[], direction: Direction): number[] {
  const sorted = [...prices].sort((a, b) => a - b);
  return direction === 'asc' ? sorted : sorted.reverse();
}
