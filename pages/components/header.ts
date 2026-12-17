import type { Locator, Page } from '@playwright/test';

export class Header {
  readonly logo: Locator;
  readonly signInLink: Locator;
  readonly cartLink: Locator;
  readonly cartQuantity: Locator;
  /** Logged in only: the dropdown button showing the customer's full name. */
  readonly userMenu: Locator;

  constructor(page: Page) {
    const navigation = page.getByRole('navigation');
    this.logo = navigation.getByRole('link', { name: 'Practice Software Testing - Toolshop' });
    this.signInLink = page.getByRole('menubar', { name: 'Main menu' }).getByRole('link', { name: 'Sign in' });
    // The cart link and its badge only appear once the cart has at least one item.
    this.cartLink = page.getByTestId('nav-cart');
    this.cartQuantity = page.getByTestId('cart-quantity');
    this.userMenu = page.getByTestId('nav-menu');
  }
}
