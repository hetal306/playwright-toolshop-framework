import type { Locator, Page } from '@playwright/test';

export class ProfilePage {
  readonly title: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly city: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('page-title');
    this.firstName = page.getByTestId('first-name');
    this.lastName = page.getByTestId('last-name');
    this.email = page.getByTestId('email');
    this.city = page.getByTestId('city');
  }

  async open(): Promise<void> {
    await this.page.goto('/account/profile');
  }
}
