import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

export class HomePage {
  readonly header: Header;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly sortSelect: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.productCards = page.locator('a[data-test^="product-"]');
    this.productNames = this.productCards.getByTestId('product-name');
    this.productPrices = this.productCards.getByTestId('product-price');
    this.sortSelect = page.getByTestId('sort');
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

  /** Picks a sort option by its visible label, e.g. "Price (Low - High)". */
  async sortBy(label: string): Promise<void> {
    await this.sortSelect.selectOption({ label });
  }
}
