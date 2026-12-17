import { test as base } from '@playwright/test';
import { AccountPage } from '../pages/account-page';
import { CartPage } from '../pages/cart-page';
import { HomePage } from '../pages/home-page';
import { LoginPage } from '../pages/login-page';
import { ProductPage } from '../pages/product-page';
import { ProfilePage } from '../pages/profile-page';

interface Pages {
  homePage: HomePage;
  productPage: ProductPage;
  cartPage: CartPage;
  loginPage: LoginPage;
  accountPage: AccountPage;
  profilePage: ProfilePage;
}

export const test = base.extend<Pages>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  accountPage: async ({ page }, use) => {
    await use(new AccountPage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
});

export { expect } from '@playwright/test';
