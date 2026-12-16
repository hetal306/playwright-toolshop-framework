import { test, expect } from '@playwright/test';

test.describe('Home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows the shop with a list of products', async ({ page }) => {
    await expect(page).toHaveTitle(/Practice Software Testing - Toolshop/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Practice Software Testing - Toolshop');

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
