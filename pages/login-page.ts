import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly heading: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { name: 'Login' });
  }
}
