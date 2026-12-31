# Playwright Toolshop Framework

[![Tests](https://github.com/hetal306/playwright-toolshop-framework/actions/workflows/tests.yml/badge.svg)](https://github.com/hetal306/playwright-toolshop-framework/actions/workflows/tests.yml)

Test automation framework in **Playwright Test + TypeScript** for
[Toolshop](https://github.com/testsmith-io/practice-software-testing), the practice web shop for
testers by Testsmith (Angular UI, Laravel REST API).

## What works so far

- UI tests in Chromium, Firefox and WebKit (the engine of Safari), running in parallel: home page (shop header, product list, Sign in navigation), the cart
  (add a product twice, check quantity, price, line total and cart total), login form (success and wrong
  password), My account (logged in and guest), and the profile page
- Data-driven tests: one test body runs once per row of a data table (like TestNG's `@DataProvider`):
  sorting the product list (name and price, both directions), login form validation messages, and
  API search terms
- Network mocking with `page.route()` (`mocks/products.ts`): the UI gets a fake or changed API answer
  to show states the shared data can't produce on demand: an empty product list, a product that is out
  of stock with a made-up name and price, a failing search, and the loading placeholders while the
  product list is held back
- Accessibility checks with axe (`@axe-core/playwright`): home, product, cart, login and account pages
  are scanned against WCAG 2.1 AA. Toolshop's current problems are listed with a reason in
  `test-data/known-a11y-violations.ts` and shown in the HTML report; any other violation fails the test
- Visual comparison with `toHaveScreenshot()`: login form (empty and with errors), a product card and the
  cart table are compared with reference images, pixel by pixel. Runs in CI only (see below)
- Page Objects (`pages/`) handed to tests by custom fixtures (`fixtures/pages.ts`): tests ask for
  `homePage`, `productPage`, `cartPage`, `loginPage`, `accountPage`, `profilePage` instead of creating them
- Login state reuse: a `setup` project registers a fresh made-up customer through the API, logs in once
  through the login form and saves the browser state (`playwright/.auth/customer.json`, git-ignored);
  logged-in tests start from it with `test.use({ storageState })`. Guest tests start logged out.
- API tests with Playwright's `request` fixture: status, product list and search, registration (incl.
  duplicate e-mail), login with a token and reading the own profile, rejected logins and missing tokens
- Test data through the API: fixtures register a fresh made-up customer per test (`registeredCustomer`),
  or also put its login token into the browser before the page loads (`loggedInCustomer`), so UI tests
  start as that customer without clicking through the login form
- Toolshop's `data-test` attributes used as test ids (`page.getByTestId('product-name')`)
- `baseURL` can be changed with the `BASE_URL` environment variable
- HTML report, plus a screenshot on failure
- Retries in CI: a failed test runs again up to 2 times. The first retry records a trace, and a test that
  only passes on a retry is reported as "flaky" and still turns CI red
- ESLint with TypeScript and Playwright rules (missing `await`, forgotten `test.only`, hard waits)
  and a TypeScript type check
- GitHub Actions for every pull request and every push to `main` (see "The CI pipeline")

## Where the tests run

| Where | Toolshop instance | Why |
| --- | --- | --- |
| GitHub Actions | Toolshop release 2.5 in Docker (`compose.yaml`): UI `localhost:4200`, API `localhost:8091` | Own data, reset on every run |
| Local (Apple Silicon Mac) | Public site: UI practicesoftwaretesting.com, API api.practicesoftwaretesting.com | Toolshop's API and UI images are built for amd64 only and crash under Docker's emulation on Apple Silicon |

The public site runs Toolshop's newest code, which is ahead of release 2.5, so tests only rely on what both have.

On an amd64 machine with Docker, Toolshop can also run locally:

```bash
npm run toolshop:up                              # start Toolshop and seed the database
BASE_URL=http://localhost:4200 API_URL=http://localhost:8091 npm test
npm run toolshop:down
```

## The CI pipeline

1. **Type check and lint**: a mistake here stops the run within seconds.
2. **Tests, split over 2 machines** (sharding): each starts its own Toolshop with a freshly seeded database
   and runs half of the tests in Microsoft's Playwright Docker image (`docker/playwright.sh`). The image
   contains the browsers, Linux packages and fonts, so nothing has to be installed and the visual tests always
   see the same fonts.
3. **HTML report**: the partial reports are merged into one, kept as artifact `playwright-report` for 14 days.

## Visual comparison

The reference images in `tests/visual/references/` show Toolshop 2.5 rendered on the CI's Linux. macOS draws
fonts differently and the public site has other styles, so the Playwright project `visual` only exists in CI.
The images show small areas without Toolshop's logo or product photos. No pixel difference is tolerated: a
price of $12.60 instead of $12.50 changes only 3 pixels.

After an intended change, create new images in CI, look at them, and commit them:

```bash
gh workflow run tests.yml --ref <branch> -f update_references=true
gh run download <run-id> -n visual-references -D tests/visual/references
```

## Requirements

- Node.js 26 LTS (`node -v`)

## Setup

```bash
npm ci                      # install the exact versions from package-lock.json
npx playwright install      # download the browser builds for this Playwright version
```

## Running the tests

```bash
npm test                    # all tests, headless
npx playwright test --project=api        # API tests only
npx playwright test --project=chromium   # UI tests in one browser (or firefox, webkit)
npm run test:headed         # watch the browser
npm run test:ui             # Playwright's UI mode: pick tests, time-travel through each step
npm run report              # open the last HTML report
npm run typecheck           # TypeScript type check
npm run lint                # ESLint
BASE_URL=<ui-url> API_URL=<api-url> npm test   # another Toolshop instance
```

A failed test's trace can be opened from the HTML report, or with
`npx playwright show-trace test-results/<test-folder>/trace.zip`.

`BASE_URL` is the UI address, `API_URL` the API address. Both default to the public site.

## Page Objects and fixtures

```ts
import { test, expect } from '../../fixtures';

test('adding a product twice ...', async ({ homePage, productPage, cartPage }) => {
  await homePage.open();
  const productName = await homePage.openAvailableProduct();   // first product in stock right now
  await expect(productPage.name).toHaveText(productName);
  await productPage.increaseQuantityTo(2);
  await productPage.addToCart();
  await expect(productPage.header.cartQuantity).toHaveText('2');
  // ...
});
```

Page Objects hold the locators and actions; the assertions stay in the test, so a test shows what it checks.

Test data from the API, then a check in the UI:

```ts
test('profile page shows the data the customer registered with', async ({ loggedInCustomer, profilePage }) => {
  await profilePage.open();
  await expect(profilePage.firstName).toHaveValue(loggedInCustomer.first_name);
  // ...
});
```

Data-driven: a loop over a table creates one test per row, each with its own name in the report:

```ts
const sortCases = [
  { option: 'Name (A - Z)', direction: 'asc' },
  { option: 'Name (Z - A)', direction: 'desc' },
];

for (const { option, direction } of sortCases) {
  test(`"${option}" sorts the first page by name, ${direction}`, async ({ homePage }) => {
    await homePage.sortBy(option);
    // expected order = the shown names, sorted by the test itself
  });
}
```

Network mocking: change the real API answer before the page sees it:

```ts
test('a product card shows the name, price and stock state the API sends', async ({ page, homePage }) => {
  await changeFirstProduct(page, { name: 'Mocked Test Product', price: 1234.5, in_stock: false });
  await homePage.open();
  await expect(homePage.cardOutOfStock(homePage.productCards.first())).toHaveText('Out of stock');
  // ...
});
```

Accessibility: scan the rendered page, fail on violations that are not on the known list:

```ts
test('login page has no new violations', async ({ loginPage, scanForNewViolations }) => {
  await loginPage.open();
  await expect(loginPage.submitButton).toBeVisible();
  expect(await scanForNewViolations()).toEqual([]);
});
```

A failure lists each new violation: rule, impact, element and what is wrong. The full axe result is
attached to the test in the HTML report.

## API examples (what the API tests do, by hand)

```bash
curl https://api.practicesoftwaretesting.com/status
curl "https://api.practicesoftwaretesting.com/products/search?q=pliers"   # also hammer, saw, drill
curl "https://api.practicesoftwaretesting.com/products/search?q=xyz-no-such-product"   # total 0, empty data

# log in with Toolshop's published demo customer, then read the profile with the token
curl -X POST https://api.practicesoftwaretesting.com/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@practicesoftwaretesting.com","password":"welcome01"}'
curl https://api.practicesoftwaretesting.com/users/me \
  -H "Accept: application/json" -H "Authorization: Bearer <access_token from the login>"
```

## Project structure

```
playwright.config.ts   test runner settings: test folder, baseURL, reporters, browsers
tsconfig.json          TypeScript settings for type checking
eslint.config.mjs      lint rules: JavaScript, typescript-eslint (type-aware), eslint-plugin-playwright
tests/ui/              UI tests (Playwright projects "chromium", "firefox", "webkit")
pages/                 Page Objects: locators and page actions, no assertions
fixtures/index.ts      the `test` every test imports: Page Object fixtures + test data fixtures
fixtures/pages.ts      Page Object fixtures (homePage, cartPage, ...)
fixtures/data.ts       test data fixtures (registeredCustomer, loggedInCustomer)
fixtures/accessibility.ts  axe scan fixture (scanForNewViolations)
utils/price.ts         price parsing and formatting the way Toolshop shows prices
utils/sorting.ts       expected sort order for names and prices (sorting tests)
mocks/products.ts      fake or changed product API answers for UI tests (page.route)
utils/env.ts           UI and API addresses (BASE_URL, API_URL)
utils/auth-state.ts    where the saved login is stored
tests/api/             API tests (project "api", runs once, no browser) + response types
tests/visual/          visual comparison (project "visual", CI only) + reference images
tests/setup/           login setup (project "setup", runs before the UI tests)
api/                   API helpers used for test data (register, log in)
test-data/             made-up users (`newCustomer()`, an unknown user), product names, known
                       accessibility violations
compose.yaml           Toolshop in Docker: database, API, nginx, UI
docker/playwright.sh   runs a command in the Playwright Docker image (used in CI)
docker/nginx.conf      nginx in front of the Toolshop API (port 8091)
.github/workflows/     CI pipeline
.github/actions/       steps shared by the CI jobs: dependencies, Toolshop, Playwright image
```

## Roadmap

- [x] 0. Project setup: git, `.gitignore`, project notes
- [x] 1. Playwright + TypeScript setup, first test, HTML report, trace viewer
- [x] 2. Toolshop in Docker in CI, configurable `baseURL`
- [x] 3. ESLint + TypeScript type check
- [x] 4. API tests
- [x] 5. Page Objects + custom fixtures
- [x] 6. Login state reuse
- [x] 7. Test data created through the API
- [x] 8. Data-driven tests
- [x] 9. Network mocking
- [x] 10. Accessibility checks (axe)
- [x] 11. Visual comparison
- [x] 12. Chrome, Firefox and WebKit; parallel runs; retries and traces
- [ ] 13. GitHub Actions with sharding and the HTML report as an artifact
- [ ] 14. Final README
- [ ] Later: experiment with Playwright's AI test agents (planner, generator, healer) on planted bugs and
  broken locators

## Test data

Only Toolshop's published demo accounts and made-up data are used. No real personal data.
Tests register their own made-up customers ("Test Customer", random `pw-…@example.com` address,
random password, Musterstadt address), also on the public site: a handful per run. They are never deleted
(Toolshop has no endpoint for customers to delete themselves); in CI the database is fresh every run.

## About Toolshop

Toolshop is made by [Testsmith](https://github.com/testsmith-io/practice-software-testing) and has its own
license. This repository contains no Toolshop code: CI pulls Testsmith's published Docker images.
