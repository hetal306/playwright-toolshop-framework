import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

export class ProductPage {
  readonly header: Header;
  readonly name: Locator;
  /** Price without currency sign, e.g. "14.15". */
  readonly unitPrice: Locator;
  readonly quantity: Locator;
  readonly increaseQuantityButton: Locator;
  readonly addToCartButton: Locator;
  readonly notification: Locator;

  constructor(page: Page) {
    this.header = new Header(page);
    this.name = page.getByTestId('product-name');
    this.unitPrice = page.getByTestId('unit-price');
    this.quantity = page.getByTestId('quantity');
    this.increaseQuantityButton = page.getByTestId('increase-quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.notification = page.getByRole('alert');
  }

  async increaseQuantityTo(quantity: number): Promise<void> {
    const current = Number(await this.quantity.inputValue());
    for (let i = current; i < quantity; i++) {
      await this.increaseQuantityButton.click();
    }
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }
}
