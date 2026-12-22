import { test, expect } from '../../fixtures';
import { mockProductList, replaceProductPhotos, singleProductList } from '../../mocks/products';
import { inStockProduct } from '../../test-data/products';

// Only small areas without Toolshop's logo and product photos: the reference images are in a public repo.
test.describe('Visual comparison', () => {
  test('login form', async ({ loginPage }) => {
    await loginPage.open();

    await expect(loginPage.form).toHaveScreenshot('login-form.png');
  });

  test('login form with validation errors', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login('', '');
    await expect(loginPage.emailError).toBeVisible();
    await expect(loginPage.passwordError).toBeVisible();

    await expect(loginPage.form).toHaveScreenshot('login-form-errors.png');
  });

  test('product card of an out-of-stock product', async ({ page, homePage }) => {
    await replaceProductPhotos(page);
    await mockProductList(page, singleProductList);
    await homePage.open();
    await expect(homePage.productNames).toHaveText('Mocked Test Product');

    await expect(homePage.productCards).toHaveScreenshot('product-card-out-of-stock.png');
  });

  test('cart table with one product', async ({ homePage, productPage, cartPage }) => {
    await homePage.open();
    await homePage.openProduct(inStockProduct);
    await productPage.addToCart();
    await productPage.header.cartLink.click();
    await expect(cartPage.total).toBeVisible();
    // The "added to cart" message stays on screen for some seconds and can cover the table.
    await expect(productPage.notification).toBeHidden({ timeout: 15_000 });

    await expect(cartPage.table).toHaveScreenshot('cart-table.png');
  });
});
