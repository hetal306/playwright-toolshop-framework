import { test, expect } from '../../fixtures';
import type { ProductPage } from './types';

// Toolshop searches product names only. Release 2.5 matches any part of a name, the public site whole words
// ("hammer" finds "Sledgehammer" only in 2.5). So the tests check that every result contains the term,
// never how many results there are.
const searchTerms = ['pliers', 'hammer', 'saw', 'drill'];

test.describe('Products API: search', () => {
  for (const term of searchTerms) {
    test(`"${term}" returns only products with "${term}" in the name`, async ({ request }) => {
      const response = await request.get('/products/search', { params: { q: term } });

      expect(response.status()).toBe(200);
      const page = (await response.json()) as ProductPage;
      expect(page.data.length).toBeGreaterThan(0);
      for (const product of page.data) {
        expect(product.name.toLowerCase()).toContain(term);
      }
    });
  }

  test('a term no product name contains returns an empty result', async ({ request }) => {
    const response = await request.get('/products/search', { params: { q: 'xyz-no-such-product' } });

    expect(response.status()).toBe(200);
    const page = (await response.json()) as ProductPage;
    expect(page.total).toBe(0);
    expect(page.data).toEqual([]);
  });
});
