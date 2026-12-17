import { test, expect } from '../../fixtures';
import type { ProductPage } from './types';

test.describe('Products API', () => {
  test('GET /products returns the first page of products', async ({ request }) => {
    const response = await request.get('/products');

    expect(response.status()).toBe(200);
    const page = (await response.json()) as ProductPage;
    expect(page.current_page).toBe(1);
    expect(page.data.length).toBeGreaterThan(0);
    expect(page.data.length).toBeLessThanOrEqual(page.per_page);
    for (const product of page.data) {
      expect(product.name).not.toBe('');
      expect(product.price).toBeGreaterThan(0);
    }
  });
});
