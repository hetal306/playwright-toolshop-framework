import { test, expect } from '../../fixtures';
import { inStockProduct } from '../../test-data/products';

// Each test waits for the page's main content before scanning: axe only checks what is rendered.
// Known Toolshop violations (test-data/known-a11y-violations.ts) are listed in the report, not failed.
test.describe('Accessibility (WCAG 2.1 AA, axe)', () => {
  test('home page has no new violations', async ({ homePage, scanForNewViolations }) => {
    await homePage.open();
    await expect(homePage.productNames.first()).toBeVisible();

    expect(await scanForNewViolations()).toEqual([]);
  });

  test('product page has no new violations', async ({ homePage, productPage, scanForNewViolations }) => {
    await homePage.open();
    await homePage.openProduct(inStockProduct);
    await expect(productPage.name).toHaveText(inStockProduct);

    expect(await scanForNewViolations()).toEqual([]);
  });

  test('cart page has no new violations', async ({ homePage, productPage, cartPage, scanForNewViolations }) => {
    await homePage.open();
    await homePage.openProduct(inStockProduct);
    await productPage.addToCart();
    await expect(productPage.header.cartQuantity).toHaveText('1');
    await productPage.header.cartLink.click();
    await expect(cartPage.total).toBeVisible();

    expect(await scanForNewViolations()).toEqual([]);
  });

  test('login page has no new violations', async ({ loginPage, scanForNewViolations }) => {
    await loginPage.open();
    await expect(loginPage.submitButton).toBeVisible();

    expect(await scanForNewViolations()).toEqual([]);
  });

  test('account page has no new violations', async ({ loggedInCustomer, accountPage, scanForNewViolations }) => {
    await accountPage.open();
    await expect(accountPage.title).toHaveText('My account');
    await expect(accountPage.header.userMenu).toHaveText(
      `${loggedInCustomer.first_name} ${loggedInCustomer.last_name}`,
    );

    expect(await scanForNewViolations()).toEqual([]);
  });
});
