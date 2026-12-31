import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

export class HomePage {
  readonly header: Header;
  readonly productCards: Locator;
  /** Products that can be bought at the listed price: in stock and without the 5% eco discount. */
  readonly availableCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly sortSelect: Locator;
  readonly noResults: Locator;
  /** Grey placeholder cards shown while the product list loads. */
  readonly loadingPlaceholders: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchTerm: Locator;
  readonly searchResultCount: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.productCards = page.locator('a[data-test^="product-"]');
    this.availableCards = this.productCards
      .filter({ hasNot: page.getByTestId('out-of-stock') })
      .filter({ hasNot: page.getByTestId('eco-badge') });
    this.productNames = this.productCards.getByTestId('product-name');
    this.productPrices = this.productCards.getByTestId('product-price');
    this.sortSelect = page.getByTestId('sort');
    this.noResults = page.getByTestId('no-results');
    // Toolshop gives the placeholders no data-test attribute.
    this.loadingPlaceholders = page.locator('.card.skeleton');
    this.searchInput = page.getByTestId('search-query');
    this.searchButton = page.getByTestId('search-submit');
    this.searchTerm = page.getByTestId('search-term');
    this.searchResultCount = page.getByTestId('search-result-count');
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

  cardOutOfStock(card: Locator): Locator {
    return card.getByTestId('out-of-stock');
  }

  async openProduct(name: string): Promise<void> {
    await this.productCard(name).click();
  }

  /** Opens the first product that can be bought right now and returns its name. */
  async openAvailableProduct(): Promise<string> {
    const card = this.availableCards.first();
    const name = (await this.cardName(card).innerText()).trim();
    await card.click();
    return name;
  }

  /** Picks a sort option by its visible label, e.g. "Price (Low - High)". */
  async sortBy(label: string): Promise<void> {
    await this.sortSelect.selectOption({ label });
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }
}
