import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

export class AccountPage {
  readonly header: Header;
  readonly title: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.title = page.getByTestId('page-title');
  }

  async open(): Promise<void> {
    await this.page.goto('/account');
  }
}
