import { test, expect } from '../../fixtures';
import { formatPrice, parsePrice } from '../../utils/price';

test.describe('Cart', () => {
  test('adding a product twice shows it in the cart with the right totals', async ({
    homePage,
    productPage,
    cartPage,
  }) => {
    await homePage.open();
    const productName = await homePage.openAvailableProduct();
    await expect(productPage.name).toHaveText(productName);
    const unitPrice = parsePrice(await productPage.unitPrice.innerText());

    await productPage.increaseQuantityTo(2);
    await expect(productPage.quantity).toHaveValue('2');
    await productPage.addToCart();

    await expect(productPage.notification).toHaveText('Product added to shopping cart.');
    await expect(productPage.header.cartQuantity).toHaveText('2');

    await productPage.header.cartLink.click();
    const line = cartPage.line(productName);
    await expect(line.quantity).toHaveValue('2');
    await expect(line.price).toHaveText(formatPrice(unitPrice));
    await expect(line.lineTotal).toHaveText(formatPrice(unitPrice * 2));
    await expect(cartPage.total).toHaveText(formatPrice(unitPrice * 2));
  });
});
