import type { Page } from '@playwright/test';
import { apiUrl } from '../utils/env';

// Toolshop's UI loads product lists and search results with HTTP QUERY: the criteria (page, sort, search
// term) travel in the request body, so the URL is always the bare one. The product page uses
// GET /products/<id>, which these routes do not match.
const productListUrl = `${apiUrl}/products`;
const productSearchUrl = `${apiUrl}/products/search`;

export interface MockProduct {
  name: string;
  price: number;
  in_stock: boolean;
}

interface ProductList {
  data: MockProduct[];
  total: number;
}

export const emptyProductList = {
  current_page: 1,
  data: [],
  from: null,
  last_page: 1,
  per_page: 9,
  to: null,
  total: 0,
};

/** A list with one made-up product, so its card looks the same whatever the shop's data is. */
export const singleProductList = {
  ...emptyProductList,
  data: [
    {
      id: '01mockedproduct',
      name: 'Mocked Test Product',
      description: 'Made up for the tests',
      price: 12.5,
      in_stock: false,
      is_location_offer: false,
      is_rental: false,
      is_eco_friendly: false,
      co2_rating: 'B',
      product_image: { file_name: 'mocked.svg' },
    },
  ],
  from: 1,
  to: 1,
  total: 1,
};

/** Shows a plain grey picture instead of every product photo. */
export async function replaceProductPhotos(page: Page): Promise<void> {
  await page.route('**/assets/img/products/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#ccc"/></svg>',
    }),
  );
}

/** Answers the product list request with `body` instead of asking the API. */
export async function mockProductList(page: Page, body: object): Promise<void> {
  await page.route(productListUrl, (route) => route.fulfill({ json: body }));
}

/** Lets the real product list through, but changes the first product in it. */
export async function changeFirstProduct(page: Page, changes: Partial<MockProduct>): Promise<void> {
  await page.route(productListUrl, async (route) => {
    const response = await route.fetch();
    const list = (await response.json()) as ProductList;
    const [first] = list.data;
    if (!first) {
      throw new Error('The real product list is empty: nothing to change');
    }
    list.data[0] = { ...first, ...changes };
    await route.fulfill({ response, json: list });
  });
}

/** Makes every product search fail with a server error. */
export async function failProductSearch(page: Page, status = 500): Promise<void> {
  await page.route(productSearchUrl, (route) => route.fulfill({ status, json: { message: 'Server Error' } }));
}

export interface HeldRequest {
  /** True once the request has been caught, so a route that matches nothing cannot pass unnoticed. */
  isCaught: () => boolean;
  release: () => void;
}

/** Holds the product list request until `release()` is called. */
export async function holdProductList(page: Page): Promise<HeldRequest> {
  let caught = false;
  const released = Promise.withResolvers<void>();
  await page.route(productListUrl, async (route) => {
    caught = true;
    await released.promise;
    await route.continue();
  });
  return { isCaught: () => caught, release: () => released.resolve() };
}
