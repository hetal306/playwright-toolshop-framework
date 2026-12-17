import { test, expect } from '../../fixtures/pages';

test.describe('Home page', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('shows the shop with a list of products', async ({ page, homePage }) => {
    await expect(page).toHaveTitle(/Practice Software Testing - Toolshop/);
    // Not the <h1>: the public site runs unreleased code with an <h1> that release 2.5 (Docker, CI) doesn't have.
    await expect(homePage.header.logo).toBeVisible();

    const firstCard = homePage.productCards.first();
    await expect(homePage.cardName(firstCard)).not.toBeEmpty();
    await expect(homePage.cardPrice(firstCard)).toHaveText(/^\$\d+\.\d{2}$/);
  });

  test('Sign in link opens the login page', async ({ page, homePage, loginPage }) => {
    await homePage.header.signInLink.click();

    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(loginPage.heading).toBeVisible();
  });
});
