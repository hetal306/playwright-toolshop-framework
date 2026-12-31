# CLAUDE.md — Playwright Toolshop Framework

Context for Claude Code. Read this first in every session.

## What this project is

A test automation framework in **Playwright Test + TypeScript** for **Toolshop**, Testsmith's
practice web shop for testers (repo `testsmith-io/practice-software-testing`, live at
practicesoftwaretesting.com). Public GitHub repo, built one small step at a time.

It should end up showing: Page Objects with fixtures, UI and API tests, API calls for test data
setup, network mocking, auth state reuse, data-driven tests, accessibility checks (axe), visual
comparison where stable, Chrome/Firefox/WebKit, parallel runs and sharding, retries + trace viewer,
HTML report, ESLint, GitHub Actions with the report as an artifact, and a good README.

Later phase on the same suite: test Playwright's AI test agents (planner, generator, healer) by
planting bugs and breaking locators on purpose, and measure how often the AI repairs a test
correctly and how often it hides a real bug.

## Application under test: Toolshop (checked Dec 2026)

- Angular UI + Laravel REST API + MariaDB. API version 5.0 ("Sprint 5"). Swagger at `/api/documentation`.
- Hosted: UI https://practicesoftwaretesting.com, API https://api.practicesoftwaretesting.com
  (`/status` → `{"version":"5.0",...}`, behind Cloudflare). Data there is shared with everyone.
- Version with deliberate bugs ("Sprint 5 with bugs", 40+ bugs for exploratory testing):
  UI https://with-bugs.practicesoftwaretesting.com, API https://api-with-bugs.practicesoftwaretesting.com.
- Published demo accounts (from Toolshop's README; the ONLY real-looking accounts allowed in this repo;
  since Step 7 no test uses them, tests register their own made-up customers):

  | Role | E-mail | Password |
  | --- | --- | --- |
  | admin | admin@practicesoftwaretesting.com | welcome01 |
  | user | customer@practicesoftwaretesting.com | welcome01 |
  | user | customer2@practicesoftwaretesting.com | welcome01 |
  | user | customer3@practicesoftwaretesting.com | pass123 |

- Docker: Toolshop's `docker-compose.prod.yml` uses prebuilt images
  `testsmith/practice-software-testing-${SPRINT}-api` / `-ui` (+ `-web`, `-cron`, `yobasystems/alpine-mariadb:10.6.11`).
  `SPRINT=sprint5` or `SPRINT=sprint5-with-bugs` picks the version. Local URLs: UI :4200, API :8091.
  Reset + seed DB: `php artisan migrate:fresh --seed` inside the API container.
  Image tag `2.5` = latest (Sep 2026). The UI image runs `ng serve` (dev server, compiles on start);
  its API URL is hard-wired to `http://localhost:8091`.
- **Image platforms:** API and UI images are **amd64 only**; Testsmith's `-web` (nginx) image is **arm64 only**;
  mariadb is multi-arch. We don't use `-web` (see compose below).
- **License (Testsmith, "All rights reserved"):** running it privately/non-commercially is allowed; publishing a
  copy or derivative works is not. → Never copy Toolshop files (code, configs) into this public repo; we only
  pull their published images. **Planted bugs for the AI-agent experiment must stay private** (local clone or
  the with-bugs version), never committed here.

## Decisions

- **Toolshop in Docker in CI; public site on the Mac** (decided with me, Dec 2026, Step 2). CI: fresh
  seeded DB per run, safe for parallel runs and sharding, stable for visual comparison, can switch to the
  with-bugs version. Locally the amd64 images crash under Docker Desktop's QEMU emulation (PHP-FPM:
  `qemu-x86_64: QEMU internal SIGSEGV`; Angular's esbuild crashes too), Rosetta is not installed on this
  Mac. Options rejected for now: installing Rosetta, building Toolshop natively from a private clone.
  Consequence: tests must also be safe on the shared public site (own data per test, no reliance on
  ids or on demo-account state that others can change).
- **Design for the AI-agent experiment from the start:** all locators live in Page Objects; assertions
  check what the user should see (texts, totals, states), not only "element exists"; one setting
  switches `sprint5` ↔ `sprint5-with-bugs`. Then a "healed" test that now passes against a real bug
  can be told apart from a correct repair.

## Tech stack (versions checked online, Dec 2026)

| Layer | Choice |
| --- | --- |
| Runtime | Node.js 26 LTS (26.15.0) via Homebrew |
| Test runner | @playwright/test 1.66.1 |
| Language | TypeScript **6.0.x** — not 7.x: typescript-eslint 8.76 supports TypeScript < 6.1 only |
| Lint | ESLint 10.x, typescript-eslint 8.76, eslint-plugin-playwright 2.12 |
| Accessibility | @axe-core/playwright 4.14 |
| App under test | Toolshop in Docker Compose (see above) |
| CI | GitHub Actions |
| Package manager | npm (commit `package-lock.json`, CI uses `npm ci`) |

## Current state — Steps 0–12 done, Step 13 next (Dec 2026)

Repo: `hetal306/playwright-toolshop-framework` on GitHub (public), branch `main`, pushed with
`gh repo create --public --source=. --push` (Dec 2026). CI: `.github/workflows/tests.yml`.

- Step 0: git repo with repo-local identity, `.gitignore`, CLAUDE.md, CLAUDE.local.md (git-ignored),
  first README.
- Step 1: `package.json` (`"type": "commonjs"`, `private`, `engines.node >=26`, scripts `test`,
  `test:headed`, `test:ui`, `report`, `typecheck`); devDependencies @playwright/test ^1.66.0,
  typescript ~6.0.3 (tilde on purpose: 6.1 would break typescript-eslint), @types/node ^26.
  Browsers installed: chromium, firefox, webkit (Playwright's own builds, tied to its version).
  `tsconfig.json`: type check only (`noEmit`; Playwright compiles TS itself), `strict` +
  `noUncheckedIndexedAccess`, `module: preserve` / `moduleResolution: bundler`, `types: ["node"]`,
  includes `playwright.config.ts` and `tests/**/*.ts`.
  `playwright.config.ts`: `testDir ./tests`, fullyParallel, forbidOnly + 2 retries on CI,
  reporters list + html (`open: never`), `baseURL` = `BASE_URL` env or the public site,
  `testIdAttribute: 'data-test'`, trace on first retry, screenshot on failure, project chromium only.
  `tests/home.spec.ts` (moved to `tests/ui/` in Step 4; 2 tests): title + logo link in the navigation (was the `<h1>`, changed in Step 2)
  + first product card has a name and a `$0.00` price;
  Sign in link → `/auth/login` + "Login" heading. Stable with `--repeat-each=5`.
  Make-it-fail: wrong h1 text → "Expected/Received" diff; link "Log in" → click times out after 30 s.

Toolshop facts learned in Step 1:
- Elements carry `data-test="..."` (e.g. `nav-sign-in`, `search-query`, `product-name`, `product-price`,
  `sort`, `pagination-next`); product cards are `a[data-test="product-<ULID>"]`.
- **Product ids change when the public site is re-seeded** → never hard-code ids; find products by name.
- **The public site runs Toolshop's unreleased `main`** (42 commits ahead of release 2.5 in Dec 2026);
  Docker (CI) and the with-bugs site run **release 2.5**. Only 2.5-and-newer things may be asserted.
  Example: the visually hidden home page `<h1>` and the "Bug Hunting" button exist only on the public site.
  (In Step 1 the with-bugs `<h1>` failure was wrongly read as a bug: it was this version difference.)
  Cheapest local check against release 2.5: `BASE_URL=https://with-bugs.practicesoftwaretesting.com`
  (but it has planted bugs, so a failure there is not proof).

Step 2 done (first CI run: Toolshop start + seed 39 s, browser install 20 s, whole job ~1.5 min):
- `compose.yaml` (project name `toolshop`): mariadb (healthcheck `mysqladmin ping`, no host port),
  laravel-api (`testsmith/...-${SPRINT:-sprint5}-api:2.5`, `platform: linux/amd64`, DB env), web
  (official `nginx:1.30-alpine` + our own `docker/nginx.conf`, port 8091, healthcheck `GET /status`),
  angular-ui (`...-ui:2.5`, amd64, `ng serve`, `NG_CLI_ANALYTICS=false`, port 4200, healthcheck with
  `start_period: 15m`). No cron service (only updates order statuses).
- `docker/nginx.conf`: our own config, every request → `/var/www/public/index.php` via FastCGI on
  `laravel-api:9000`, buffering off (the live sales feed uses Server-Sent Events).
- npm scripts: `toolshop:up` (`docker compose up -d --wait --wait-timeout 900` + seed),
  `toolshop:seed` (`php artisan migrate:fresh --seed --force`), `toolshop:down`.
- `.github/workflows/tests.yml` (pulled forward from Step 13, minimal): push to main / PR / manual;
  ubuntu-26.04 (Playwright 1.66 supports it); checkout@v7, setup-node@v7 (Node 26, npm cache), `npm ci`,
  `toolshop:up`, `playwright install --with-deps chromium`, tests with `BASE_URL=http://localhost:4200`,
  compose logs on failure, HTML report uploaded (upload-artifact@v7, 14 days).
- Make-it-fail: `BASE_URL=http://localhost:4200` with Toolshop stopped → `net::ERR_CONNECTION_REFUSED`.
- First CI run failed on the `<h1>` check (missing in 2.5) → replaced by the navigation logo link.
  Make-it-fail: wrong link name → `toBeVisible` "element(s) not found".
- README: CI badge, "Where the tests run" table, Toolshop license note.

Step 3 done:
- devDependencies eslint ^10.17.0, @eslint/js ^10.0.1, typescript-eslint ^8.76.0,
  eslint-plugin-playwright ^2.12.3. Script `lint` = `eslint .`.
- `eslint.config.mjs` (plain JS on purpose: a `.ts` config needs `jiti` or ESLint's unstable native-TS flag):
  `defineConfig` from `eslint/config` (`tseslint.config()` is deprecated); ignores report/result folders;
  `js.configs.recommended` everywhere; `tseslint.configs.recommendedTypeChecked` on `**/*.ts` with
  `projectService` (uses tsconfig.json, so every linted .ts file must be in its `include`);
  `playwright.configs['flat/recommended']` on `tests/**/*.ts`. No rule overrides.
- CI: "Type check" and "Lint" steps right after `npm ci`, before Toolshop starts (fail fast).
- Make-it-fail (planted together, then reverted): missing `await` on `toHaveURL` + `test.only` +
  `page.waitForTimeout(2000)` → test run said "1 passed"; lint: 3 errors (no-focused-test,
  no-floating-promises, missing-playwright-await) + 1 warning (no-wait-for-timeout). `page.goto(42)` →
  tsc TS2345. Playwright runs tests WITHOUT type checking, so only `npm run typecheck` catches type errors.
- Finding: Playwright 1.66 waits for pending (un-awaited) `expect`s at the end of a test, so a failing
  un-awaited assertion still fails the test; a passing one, un-awaited actions, `test.only` and hard
  waits go unnoticed by the runner → lint needed.

Step 4 done:
- Layout: `tests/ui/` (project `chromium`), `tests/api/` (project `api`: no browser, runs once,
  `baseURL` = `API_URL` env or https://api.practicesoftwaretesting.com, header `Accept: application/json`),
  `test-data/accounts.ts` (`demoCustomer`, made-up `unknownUser`). tsconfig `include` + `test-data/**/*.ts`.
  CI env `API_URL: http://localhost:8091`.
- `tests/api/types.ts`: interfaces with only the fields read (needed: typed lint rejects the `any` from
  `response.json()`; cast with `as`). Product ids untyped on purpose.
- Tests (6): `status.spec.ts` (200, app_name Toolshop, version `^\d+\.\d+$`; `environment` not checked:
  comes from env); `products.spec.ts` (page 1, 1..per_page items, name non-empty, price > 0; search `q=pliers`
  → every name matches /pliers/i; no counts: public 50 products, with-bugs 26); `users.spec.ts` (demo customer
  login → 200, bearer, token, expires_in > 0, `/users/me` email = login email; unknown user → 401
  `{"error":"Unauthorized"}`; `/users/me` without token → 401 `{"message":"Unauthorized"}`).
- Stable: api project `--repeat-each=3` (18 runs). Make-it-fail: search /hammer/i → names the first
  non-matching product; unknown-user status 200 → "Expected 200 Received 401".

Toolshop API facts (checked on the public API and in the 2.5 source, Dec 2026):
- Login `POST /users/login` `{email,password}` → `{access_token, token_type:"bearer", expires_in:300}` (JWT, 5 min).
- **Lockout:** non-admin accounts are locked after too many failed logins (HTTP 423 "Account locked…").
  → Failed-login tests use made-up e-mails only, never the shared demo accounts.
- Demo account profile fields (name, address) can be changed by anyone on the public site → assert e-mail only.
- `POST /users/login` with `{}` → 401 `{"error":"Invalid login request"}` (not 400/422): not tested yet.
- The with-bugs API differs from release 2.5 (numeric ids, 0/1 booleans, `stock` exposed, 26 products):
  NOT a stand-in for 2.5 for API tests.
- Swagger: `<api>/api/documentation`.

Step 5 done:
- `pages/`: `components/header.ts` (logo, signInLink, cartLink, cartQuantity), `home-page.ts` (open,
  productCards, productCard(name), cardName/cardPrice, openProduct), `product-page.ts` (name, unitPrice
  without "$", quantity, increaseQuantityTo(n) via the + button, addToCart, notification = role alert),
  `cart-page.ts` (line(productName) → quantity/price/lineTotal, total), `login-page.ts` (heading only).
  **Rule: Page Objects expose locators + actions, never assertions** (tests show what they check; matters
  for the AI-healer experiment). All locators live in `pages/`.
- `fixtures/pages.ts`: `base.extend<Pages>` with homePage/productPage/cartPage/loginPage; re-exports `expect`.
  UI tests import `test, expect` from `fixtures/pages`, not from `@playwright/test`.
- `utils/price.ts`: `parsePrice("$1,234.56")`, `formatPrice(28.3) → "$28.30"` (rounds to cents, thousands comma).
- `test-data/products.ts`: `inStockProduct = 'Combination Pliers'`. tsconfig `include` now `**/*.ts`.
- `tests/ui/cart.spec.ts`: open product from home → name; read unit price; + to quantity 2 (asserted
  before adding); add → alert "Product added to shopping cart." + badge "2"; cart line quantity 2,
  price = unit price, line total = 2 × price, cart total = line total (expected values computed, not hard-coded).
- Stable: chromium `--repeat-each=5` (15 runs). Make-it-fail: `add-to-basket` in ProductPage → timeout naming
  `pages/product-page.ts:32`; total × 3 → "Expected $42.45 Received $28.30".
- Against the with-bugs site: cart test fails at quantity ("Expected 2 Received 1": the + button does
  nothing — likely a planted bug); API demo-customer login → 401 plain "Unauthorized" while customer2 works
  (planted bug or someone changed that shared password: cause unknown).

Toolshop UI facts (public site + 2.5 source, Dec 2026):
- Guest cart works without login; cart id + quantity in **sessionStorage** → each test's fresh browser
  context has its own cart (parallel-safe, also on the public site).
- Cart link `nav-cart` + badge `cart-quantity` only exist once the cart has items. Cart page = `/checkout`
  (step 1 of 4: Cart, Sign in, Billing Address, Payment).
- Prices: product page `unit-price` "14.15" (no $); cart `product-price`/`line-price`/`cart-total` "$14.15"
  (Angular `number:'1.2-2'` → comma for thousands). Cart title cell contains a trailing `&nbsp;`.
- data-test names used are all present in the 2.5 templates (checked in `sprint5/UI/src/app/**` at tag 2.5).

Step 6 done:
- **Decided with me: the saved login uses a fresh made-up customer per run**, not a shared demo account
  (own data, nobody else can lock it, change its password or enable 2FA; cost: one test user per run on the
  public site).
- `utils/env.ts` (`baseUrl`, `apiUrl`; config imports them), `utils/auth-state.ts` (`customerStateFile` =
  `playwright/.auth/customer.json`, git-ignored), `test-data/users.ts` (`NewUser`, `testCustomerName`
  Test Customer, `newCustomer()`: `pw-<uuid>@example.com`, password `Pw-<12 hex>-X9!`, dob 1990-01-15,
  Musterstadt address), `api/users.ts` (`registerUser(request, user)` → `POST <apiUrl>/users/register`).
- Pages: `LoginPage` (+ email/password/submitButton, `open()`, `login()`), new `AccountPage` (`title` =
  `page-title`, `open()`), `Header.userMenu` (`nav-menu`, shows the full name). Fixture `accountPage`.
- Config: project `setup` (`tests/setup/*.setup.ts`, Desktop Chrome) → `chromium` has `dependencies: ['setup']`.
  `tests/setup/customer.setup.ts`: register via API (expect 201, body as message) → login form → URL
  `/account` + user menu visible → `storageState` saved.
- `tests/ui/account.spec.ts`: logged in (`test.use({ storageState })` in a describe): title "My account",
  then URL, user menu "Test Customer", Sign in hidden; guest: `/account` → `/auth/login` + Login heading.
- Stable: chromium `--repeat-each=3` (15 runs + 1 setup). Make-it-fail: without `storageState` and with a
  broken `auth-token` in the state file → logged-in test fails ("My account" not found).
- Found while doing make-it-fail: `toHaveURL(/account$/)` passed WITHOUT a login (the URL is `/account` for a
  moment before the guard redirects) → assert the title first (comment in the test).

Toolshop auth facts (public site + 2.5 source, Dec 2026):
- UI stores the JWT in **localStorage `auth-token`** (saved by `storageState`; sessionStorage would not be).
- **Token TTL 5 min and the UI never refreshes it** (2.5 `auth.interceptor.ts` only adds the Bearer header)
  → saved state goes stale after 5 min; fine while a run is short. Revisit if a run gets longer
  (e.g. log in per worker or re-run setup).
- `/account` is guarded: a guest is redirected to `/auth/login` after the `/users/me` check.
- Registration `POST /users/register` → 201 + user (no password). Rules (2.5 `StoreCustomer`): first/last
  name + e-mail required, e-mail unique, dob → age 18–75, password ≥ 8 with mixed case, digit, symbol and
  `uncompromised()` (server checks haveibeenpwned: needs internet from the API container).
  Public site: duplicate e-mail → **409**; breached password → 422 "appeared in a data leak".

Step 7 done:
- `api/users.ts` + `loginUser(request, email, password)`.
- `fixtures/data.ts`: `registeredCustomer` (newCustomer() → register via API, expect 201 with the response
  body as assertion message → `use(customer)`), `loggedInCustomer` (depends on registeredCustomer: API login
  → `page.addInitScript` sets localStorage `auth-token` before any page loads). No cleanup: Toolshop has no
  self-delete; CI DB is fresh per run, public site keeps the users.
- `fixtures/index.ts`: `mergeTests(pagesTest, dataTest)` + `expect`. **All tests import from `fixtures`**
  (`../../fixtures`). The setup now uses `registeredCustomer` too.
- `test-data/accounts.ts`: only `unknownUser` left (`demoCustomer` removed: no test uses a shared demo account
  any more). `tests/api/types.ts`: UserProfile + first/last name, `ValidationErrors`.
- API `users.spec.ts` (4): fresh customer login → token → `/users/me` matches email/first/last name;
  duplicate e-mail → 409 `{"email":["A customer with this email address already exists."]}`; unknown user 401;
  no token 401.
- Pages: `LoginPage.error` (`login-error`), new `ProfilePage` (title, firstName, lastName, email, city; `open()`
  → `/account/profile`), fixture `profilePage`.
- UI `login.spec.ts` (2): form login → "My account" + menu "Test Customer"; wrong password (own fresh user, so
  no lockout risk) → error contains "Invalid email or password" + still `/auth/login`.
  UI `profile.spec.ts` (1): `loggedInCustomer` → profile inputs have the registered values.
- Stable: the 7 new/changed tests `--repeat-each=3` (21 runs + setup). Make-it-fail: no `addInitScript` →
  "Profile" not found (lands on login); duplicate with a new e-mail → "Expected 409 Received 201".

More Toolshop facts (Dec 2026):
- Duplicate e-mail on register → **409** in 2.5 too (`StoreCustomer::failedValidation`: pure uniqueness
  failure → 409, otherwise 422).
- Login error text: public "Invalid email or password"; 2.5 i18n "Invalid email or password. Please try again."
  → `toContainText('Invalid email or password')`.
- Profile page inputs (`first-name`, `last-name`, `email`, `phone`, `street`, `postal_code`, `city`, `state`,
  `country`) are filled after the page loads the profile from the API (`toHaveValue` waits for it).
- **with-bugs API registration expects the OLD flat shape** (`address`, `city`, `country` as top-level strings)
  → 422 with our nested `address`. The with-bugs site is therefore not usable for anything that registers
  users (incl. the `setup` project, so no UI test runs there). Not a target environment.

Step 8 done (data-driven: a `for` loop over a data table calls `test()` once per row, each with its own name):
- All tests import `test`/`expect` from `fixtures` (status/products API tests switched too).
- API `search.spec.ts` (5): terms pliers, hammer, saw, drill → 200, ≥1 result, every name contains the term
  (lower case); "xyz-no-such-product" → total 0, data []. No counts. Old search test moved out of products.spec.ts.
- UI `sorting.spec.ts` (4): Name (A - Z)/(Z - A), Price (Low - High)/(High - Low) on the home page's first page;
  expected order computed by `utils/sorting.ts` (`sortedNames` case-insensitive localeCompare, `sortedPrices`)
  from the shown list; checks inside `expect(async () => ...).toPass({ timeout: 10_000 })`. Two loops (name,
  price) instead of one with an if: eslint-plugin-playwright warns on conditional expects. One
  `eslint-disable-next-line playwright/prefer-web-first-assertions` (with reason) for `allInnerTexts()`.
- UI `login-validation.spec.ts` (4): empty e-mail "Email is required", no @ "Email format is invalid", empty
  password "Password is required", 2 chars "Password length is invalid"; the other field's error and
  `login-error` hidden, URL stays `/auth/login`. Case names the error locator (`loginPage[errorShownIn]`) to
  avoid conditionals.
- Pages: `HomePage` + productNames, productPrices, sortSelect, `sortBy(label)`; `LoginPage` + emailError,
  passwordError.
- Stable: the 12 new tests `--repeat-each=5` (60 runs). Make-it-fail: search expects "pliers" for every term
  → names the non-matching product; Price (Low - High) with `desc` → toPass timeout with the diff;
  wrong validation text → Expected/Received.

Toolshop facts for Step 8 (Dec 2026):
- Sort option labels (same in 2.5 i18n and public): Name (A - Z), Name (Z - A), Price (High - Low),
  Price (Low - High), plus CO₂ Rating options. Values `name,asc` etc. 9 products per page.
- **The UI loads product lists and searches with HTTP `QUERY`** (RFC method; criteria page/sort/q in the JSON
  body, URL always bare `/products` or `/products/search`), public site AND 2.5 (`product.service.ts`
  `query()`, API `Route::match(['QUERY'], ...)`). In Step 8 this was wrongly noted as "2.5 uses GET";
  corrected in Step 9. → Never wait for a specific request; retry the check on the shown list.
  The API also still answers `GET /products/search?q=` (used by the API tests).
- **Search: 2.5 uses `name LIKE %term%`; the public site matches whole words** ("hammer": public 6 without
  Sledgehammer, 2.5 seed 7 with it; "sledge" finds Sledgehammer on public).
- Login form validation runs in the browser after clicking Login (`submitted`), no request: data-test
  `email-error`, `password-error`. 2.5 validators: email required + format, password required, 3–40 chars.

Step 9 done:
- `mocks/products.ts` (helpers take `page`; routes on exact URLs `${apiUrl}/products` and
  `${apiUrl}/products/search`, so local/CI API addresses work): `mockProductList(page, body)` (fulfill with
  fake JSON), `emptyProductList`, `changeFirstProduct(page, changes)` (`route.fetch()` real answer → change
  data[0] → `route.fulfill({ response, json })`), `failProductSearch(page, status=500)`, `holdProductList(page)`
  → `{ isCaught(), release() }` (route waits on a promise, then `route.continue()`).
- Pages: `HomePage` + noResults, loadingPlaceholders (`.card.skeleton`, no data-test), searchInput, searchButton,
  searchTerm, searchResultCount, `cardOutOfStock(card)`, `search(term)`.
- UI `product-list-mocked.spec.ts` (4): empty list → "There are no products found." + 0 cards; changed first
  product (name, price 1234.5, in_stock false) → card name, "$1234.50" (cards use toFixed(2), no thousands
  comma), "Out of stock"; search 500 → term "pliers", "0 products found for 'pliers'", no-results, 0 cards
  (2.5 error handler clears results on purpose); held list → placeholders visible + 0 cards, release →
  cards, 0 placeholders.
- Fixed the Step 8 sorting comment (QUERY in both versions).
- Stable: `--repeat-each=5` (20 runs + setup). Make-it-fail: route URL `/product` (matches nothing, silently)
  → changed-product test receives "Combination Pliers", empty-list test finds no "no-results"; no search
  mock → "4 products found". **Found:** the loading test first PASSED with a non-matching route (real API
  fast, placeholders still caught for a moment) → `isCaught()` + `expect.poll(..., { message })` now fails
  with "the mock catches the product list request" at the line (a bare awaited promise gave only
  "Test timeout exceeded" without a line).
- CORS: fulfilled cross-origin QUERY answers need no extra headers (Playwright handles it; checked on the
  public site).

Step 10 done:
- devDependency `@axe-core/playwright` ^4.14.1 (latest Dec 2026, brings axe-core ~4.14.1).
- **Decided with me: known violations listed explicitly, any new one fails** (not "zero violations", not a
  hand-picked rule set).
- `test-data/known-a11y-violations.ts`: `{ rule, html: RegExp, reason }`; matched on rule id + the element's
  HTML (axe's CSS selectors change with the page, e.g. `.checkbox:nth-child(2) > ul`). Remove an entry once
  Toolshop fixes it.
- `fixtures/accessibility.ts`: fixture `scanForNewViolations()` → AxeBuilder with tags wcag2a, wcag2aa,
  wcag21a, wcag21aa (WCAG 2.1 AA: EN 301 549 / BFSG / BITV); attaches `axe-violations.json` to the test;
  known ones → test annotations "known accessibility violation" (HTML report); returns new ones as
  `{ rule, impact, element, help }`. Merged in `fixtures/index.ts`.
- UI `accessibility.spec.ts` (5): home, product, cart (1 item), login, account (`loggedInCustomer`); each
  waits for main content, then `expect(await scanForNewViolations()).toEqual([])`.
- Stable: `--repeat-each=5` (25 runs + setup). Make-it-fail: known `button-name` entry removed → login test
  lists it; alt removed from the first product image → home test lists `image-alt` (critical).

Accessibility facts (public site; same markup in 2.5 templates, Dec 2026):
- `button-name` (critical): show/hide password button (`shared/password-input`, `btn btn-outline-secondary`,
  icon only) on login.
- `label-content-name-mismatch` (serious): `#language` aria-label "Select language" vs visible "EN" (every
  page); `nav-cart` aria-label "cart" vs visible count (when the cart has items).
- `list` (serious): subcategory `<ul>` in the home page category filter (recursive ng-template).
- with-bugs site has many more (image-alt with broken.png, label, select-name, color-contrast, button-name on
  quantity buttons): planted bugs, not a stand-in for 2.5.

Step 11 done (first worked on in a branch, `visual-tests`, so `main` never ran without references):
- **Decided with me: reference images are created in CI and committed; only small areas, no logo, no product
  photos** (Toolshop's licence). A Playwright container on the Mac is no alternative: the Mac tests the public
  site, whose `styles.css`, login CSS and home template differ from release 2.5.
- Project `visual` (`tests/visual/`, only defined when `CI` is set; references in `tests/visual/references/`,
  no platform suffix; `screenshot.css` hides the sales feed and chat widgets and sets the font). No pixel tolerance on purpose:
  a price of $12.60 instead of $12.50 differs by only 3 pixels.
- `visual.spec.ts` (4): login form, login form with errors, product card (fully mocked `singleProductList` +
  grey picture via `replaceProductPhotos`), cart table (waits until the "added" message is gone, ~5 s).
- Pages: `LoginPage.form` (`login-form`), `CartPage.table`.
- `tests.yml`: manual run with `update_references=true` → creates the images, repeats the tests 5 times
  (`--retries=0`), uploads artifact `visual-references`. Always look at new images before committing them.
- Stable: 20 runs on Linux in CI against the new references. Make-it-fail (trial references on the Mac):
  2 px button padding, paler "Out of stock", price 12.6 → each fails; missing reference → "A snapshot doesn't
  exist".
- New references may be needed after a Playwright update (new browser build), a new Playwright image (fonts) or a
  new Toolshop tag.

Step 12 done:
- @playwright/test ^1.66.1 (Chromium 161, Firefox 162, WebKit 27.2). Check the visual tests after such an update.
- Projects `firefox` (Desktop Firefox) and `webkit` (Desktop Safari) next to `chromium`: same `tests/ui`, all
  depend on `setup` (one saved login for all three). `visual` stays Chromium only, `api` runs once.
  87 tests locally, 91 in CI. No test needed a browser-specific change.
- Workers: Playwright's default (half the CPU cores: 5 on the Mac). Retries: 0 locally, 2 in CI. Checked with a
  temporary test that fails first: reported as "flaky", trace.zip recorded on retry 1 in all three browsers.
  A flaky test does not fail the run: look at the report.
- Login lifetime (5 min) is enough: in a 52 s run the saved login was used at most 44 s after setup.
- **Found: "Combination Pliers" was sold out on the public site** (orders of other users), so cart and a11y cart
  tests failed in every browser. → No fixed product on the public site: `HomePage.availableCards` (no
  `out-of-stock` label, no `eco-badge`) and `openAvailableProduct()` (returns the name). `test-data/products.ts`
  now `seededProduct`, only for the visual cart test (fresh DB in CI).
- Eco discount: 5% off the cart total if more than half of the items have CO2 rating A or B (2.5
  `cart.component.ts`), hence the eco-badge filter.
- Stable: firefox + webkit `--repeat-each=3` (150 runs + setup). Make-it-fail: the sold-out product itself
  (+ button disabled → click timeout).

## IN PROGRESS: Step 13 — GitHub Actions extended (branch `ci-pipeline`)

- **Decided with me: flaky tests make CI fail** (`failOnFlakyTests: isCI`; checked with a temporary flaky test:
  exit code 1, without the setting 0) and **CI runs the tests in Microsoft's Playwright image** instead of
  `playwright install --with-deps`: Ubuntu's package server once delivered the 140 MB of packages at 176 kB/s
  (install step 14 min instead of 43 s).
- `docker/playwright.sh <command>`: image `mcr.microsoft.com/playwright:v<installed version>-resolute` (Ubuntu
  26.04, Node 26, ~1.1 GB), host network (the UI calls `localhost:8091`), project mounted at the same path.
- `tests.yml`: `checks` (type check, lint) → `tests` (matrix, 2 shards, `fail-fast: false`, blob reports) →
  `report` (`merge-reports --reporter=html,github`, artifact `playwright-report`). Manual run with
  `update_references=true` runs `checks` + `references` instead. Shared steps: `.github/actions/prepare`.
- Reporter in CI: list + blob; locally list + html.
- `merge-reports` refuses blob reports recorded in different folders ("different test directories"): fine in CI
  (same path on both machines), a trap when trying shards locally in two copies of the project.
- Checked on the Mac in the image against the public site: both shards passed (44 + 44, no `visual`), merge of
  two shards OK, a failing test ends with exit code 1 and appears as an annotation. The 4 visual tests fail
  there: the image falls back to another font than GitHub's runner (visible in the letters), so the references
  must be renewed in CI.
- **Found while looking at the new references:** the image's `system-ui`/`sans-serif` is WenQuanYi Zen Hei, which
  has no bold: bold and normal text gave identical pictures. → `tests/visual/screenshot.css` (was
  `hide-widgets.css`) sets Liberation Sans. Make-it-fail: login button with normal weight → 173 pixels differ.
- Before (1 machine, Dec 2026): Toolshop 37 s, browsers 43 s, 91 tests 95 s with 2 workers.
- New visual references from CI run 52984309051 (20 repeat runs passed); preparing a machine (dependencies, Toolshop,
  image) took 49 s in the first run.
- Still open: first full CI run (pull request), measured times.

## Roadmap

0. Git, `.gitignore`, CLAUDE.md, CLAUDE.local.md, README ✅
1. Playwright + TypeScript setup, first test, HTML report, trace viewer ✅
2. Toolshop in Docker (own compose file, seeded DB, wait-until-ready) + minimal CI workflow running the tests against it ✅
3. ESLint + TypeScript type check ✅
4. First API tests (`request` fixture): status, products, login ✅
5. Page Objects + custom fixtures ✅
6. Auth state reuse (`storageState`) ✅
7. Test data via API (new user per test), then UI ✅
8. Data-driven tests (login cases, search, sorting) ✅
9. Network mocking (`page.route`) ✅
10. Accessibility checks (axe) ✅
11. Visual comparison (stable areas, Linux baselines) ✅
12. Chrome/Firefox/WebKit, parallel workers, retries, trace on first retry ✅
13. GitHub Actions extended: lint job, all browsers, sharding, merged HTML report as artifact
14. README polish, green CI, push
- Later: AI test agents experiment (planted bugs, broken locators, measured repair vs. hidden bug)

## Rules

- **No private data in the repo:** no real e-mails, names or passwords. Only Toolshop's published demo
  accounts (table above) or made-up test data. The repo is public.
- Code comments are **project-related only**: why a wait, a business rule, a trap of the site.
  No tutorial comments, no comments that repeat the code.
- Every new test gets a "make it fail on purpose" check (done once, then reverted).
- **Keep README.md current in the same step:** describe only what already works.
- Use the latest stable versions, checked online, not from memory.

## Gotchas

- **Shared Mac, two GitHub accounts:** git identity is set per repo (`git config --local`, never
  `--global`). Run `gh auth status` and check that **hetal306** is active before anything is pushed;
  `gh auth switch` if not.

## Useful commands

```bash
npm ci                        # install exact versions from package-lock.json
npx playwright install        # browsers for the installed Playwright version
npm test                      # run all tests
npx playwright test --project=api   # API tests only (chromium, firefox, webkit = UI)
npm run test:ui               # UI mode
npm run report                # open last HTML report
npm run typecheck             # tsc --noEmit
npm run lint                  # ESLint (type-aware)
npx playwright test --repeat-each=5   # stability check for new tests
BASE_URL=https://with-bugs.practicesoftwaretesting.com API_URL=https://api-with-bugs.practicesoftwaretesting.com npx playwright test tests/ui/home.spec.ts --no-deps  # with-bugs: only tests that register nobody
npm run toolshop:up           # Toolshop in Docker (amd64 machines / CI only, see Decisions)
npm run toolshop:down
gh run list --limit 3         # CI runs
gh run watch                  # follow the running CI job
gh auth status                # must show hetal306 as active before a push
git config --local --list     # repo-only identity
```
