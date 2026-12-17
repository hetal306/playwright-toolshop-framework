import { test, expect } from '../../fixtures';
import { parsePrice } from '../../utils/price';
import { sortedNames, sortedPrices, type Direction } from '../../utils/sorting';

interface SortCase {
  option: string;
  direction: Direction;
}

const nameSorts: SortCase[] = [
  { option: 'Name (A - Z)', direction: 'asc' },
  { option: 'Name (Z - A)', direction: 'desc' },
];

const priceSorts: SortCase[] = [
  { option: 'Price (Low - High)', direction: 'asc' },
  { option: 'Price (High - Low)', direction: 'desc' },
];

// The checks are retried with toPass() until the re-sorted list is shown. There is no wait for a request:
// Toolshop sends the sort as an HTTP QUERY request with the criteria in the body, so its URL is the same as
// the unsorted list's.
test.describe('Sorting the product list', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
    await expect(homePage.productNames.first()).toBeVisible();
  });

  for (const { option, direction } of nameSorts) {
    test(`"${option}" sorts the first page by name, ${direction}`, async ({ homePage }) => {
      await homePage.sortBy(option);

      await expect(async () => {
        // eslint-disable-next-line playwright/prefer-web-first-assertions -- retried by toPass(); the expected order is computed from the list
        const names = await homePage.productNames.allInnerTexts();
        expect(names.length).toBeGreaterThan(1);
        expect(names).toEqual(sortedNames(names, direction));
      }).toPass({ timeout: 10_000 });
    });
  }

  for (const { option, direction } of priceSorts) {
    test(`"${option}" sorts the first page by price, ${direction}`, async ({ homePage }) => {
      await homePage.sortBy(option);

      await expect(async () => {
        const prices = (await homePage.productPrices.allInnerTexts()).map(parsePrice);
        expect(prices.length).toBeGreaterThan(1);
        expect(prices).toEqual(sortedPrices(prices, direction));
      }).toPass({ timeout: 10_000 });
    });
  }
});
