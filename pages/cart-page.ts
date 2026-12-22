import type { Locator, Page } from '@playwright/test';

export interface CartLine {
  quantity: Locator;
  /** Unit price with currency sign, e.g. "$14.15". */
  price: Locator;
  /** Quantity × unit price, e.g. "$28.30". */
  lineTotal: Locator;
}

export class CartPage {
  readonly table: Locator;
  readonly total: Locator;

  constructor(private readonly page: Page) {
    this.table = page.getByRole('table');
    this.total = page.getByTestId('cart-total');
  }

  line(productName: string): CartLine {
    const row = this.page
      .getByRole('row')
      .filter({ has: this.page.getByTestId('product-title').filter({ hasText: productName }) });
    return {
      quantity: row.getByTestId('product-quantity'),
      price: row.getByTestId('product-price'),
      lineTotal: row.getByTestId('line-price'),
    };
  }
}
