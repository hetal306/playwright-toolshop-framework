import { test, expect } from '../../fixtures/pages';
import { inStockProduct } from '../../test-data/products';
import { formatPrice, parsePrice } from '../../utils/price';

test.describe('Cart', () => {
  test('adding a product twice shows it in the cart with the right totals', async ({
    homePage,
    productPage,
    cartPage,
  }) => {
    await homePage.open();
    await homePage.openProduct(inStockProduct);
    await expect(productPage.name).toHaveText(inStockProduct);
    const unitPrice = parsePrice(await productPage.unitPrice.innerText());

    await productPage.increaseQuantityTo(2);
    await expect(productPage.quantity).toHaveValue('2');
    await productPage.addToCart();

    await expect(productPage.notification).toHaveText('Product added to shopping cart.');
    await expect(productPage.header.cartQuantity).toHaveText('2');

    await productPage.header.cartLink.click();
    const line = cartPage.line(inStockProduct);
    await expect(line.quantity).toHaveValue('2');
    await expect(line.price).toHaveText(formatPrice(unitPrice));
    await expect(line.lineTotal).toHaveText(formatPrice(unitPrice * 2));
    await expect(cartPage.total).toHaveText(formatPrice(unitPrice * 2));
  });
});
