/** "$1,234.56" or "14.15" → number. Toolshop shows prices in dollars with a comma for thousands. */
export function parsePrice(text: string): number {
  return Number(text.replace(/[$,\s]/g, ''));
}

/** 28.3 → "$28.30", the way Toolshop's cart shows amounts. Rounded to whole cents first. */
export function formatPrice(amount: number): string {
  const cents = Math.round(amount * 100);
  const dollars = (cents / 100).toFixed(2);
  return `$${dollars.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}
