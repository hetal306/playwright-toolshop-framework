import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

export class HomePage {
  readonly header: Header;
  readonly productCards: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.productCards = page.locator('a[data-test^="product-"]');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  productCard(name: string): Locator {
    return this.productCards.filter({ has: this.page.getByRole('heading', { name, exact: true }) });
  }

  cardName(card: Locator): Locator {
    return card.getByTestId('product-name');
  }

  cardPrice(card: Locator): Locator {
    return card.getByTestId('product-price');
  }

  async openProduct(name: string): Promise<void> {
    await this.productCard(name).click();
  }
}
