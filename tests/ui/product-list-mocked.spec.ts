import { test, expect } from '../../fixtures';
import {
  changeFirstProduct,
  emptyProductList,
  failProductSearch,
  holdProductList,
  mockProductList,
} from '../../mocks/products';

// API answers are faked with page.route() to show states the shared, seeded data cannot produce on demand.
test.describe('Product list with mocked API answers', () => {
  test('an empty product list shows "There are no products found."', async ({ page, homePage }) => {
    await mockProductList(page, emptyProductList);

    await homePage.open();

    await expect(homePage.noResults).toHaveText('There are no products found.');
    await expect(homePage.productCards).toHaveCount(0);
  });

  test('a product card shows the name, price and stock state the API sends', async ({ page, homePage }) => {
    await changeFirstProduct(page, { name: 'Mocked Test Product', price: 1234.5, in_stock: false });

    await homePage.open();

    const card = homePage.productCards.first();
    await expect(homePage.cardName(card)).toHaveText('Mocked Test Product');
    // Product cards format with toFixed(2): no thousands separator, unlike the cart.
    await expect(homePage.cardPrice(card)).toHaveText('$1234.50');
    await expect(homePage.cardOutOfStock(card)).toHaveText('Out of stock');
  });

  test('a failing search shows no products instead of the previous list', async ({ page, homePage }) => {
    await failProductSearch(page);
    await homePage.open();
    await expect(homePage.productCards.first()).toBeVisible();

    await homePage.search('pliers');

    await expect(homePage.searchTerm).toHaveText('pliers');
    await expect(homePage.searchResultCount).toHaveText("0 products found for 'pliers'");
    await expect(homePage.noResults).toHaveText('There are no products found.');
    await expect(homePage.productCards).toHaveCount(0);
  });

  test('placeholders are shown while the product list loads', async ({ page, homePage }) => {
    const productList = await holdProductList(page);

    await homePage.open();
    await expect.poll(productList.isCaught, { message: 'the mock catches the product list request' }).toBe(true);

    await expect(homePage.loadingPlaceholders.first()).toBeVisible();
    await expect(homePage.productCards).toHaveCount(0);

    productList.release();

    await expect(homePage.productCards.first()).toBeVisible();
    await expect(homePage.loadingPlaceholders).toHaveCount(0);
  });
});
