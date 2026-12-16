import { test, expect } from '@playwright/test';

test.describe('Home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows the shop with a list of products', async ({ page }) => {
    await expect(page).toHaveTitle(/Practice Software Testing - Toolshop/);
    // Not the <h1>: the public site runs unreleased code with an <h1> that release 2.5 (Docker, CI) doesn't have.
    await expect(
      page.getByRole('navigation').getByRole('link', { name: 'Practice Software Testing - Toolshop' }),
    ).toBeVisible();

    const firstProduct = page.locator('a[data-test^="product-"]').first();
    await expect(firstProduct.getByTestId('product-name')).not.toBeEmpty();
    await expect(firstProduct.getByTestId('product-price')).toHaveText(/^\$\d+\.\d{2}$/);
  });

  test('Sign in link opens the login page', async ({ page }) => {
    await page.getByRole('menubar', { name: 'Main menu' }).getByRole('link', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  });
});
