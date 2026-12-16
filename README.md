# Playwright Toolshop Framework

Test automation framework in **Playwright Test + TypeScript** for
[Toolshop](https://github.com/testsmith-io/practice-software-testing), the open-source practice web shop
for testers (Angular UI, Laravel REST API).

## What works so far

- UI tests for the home page (shop heading, product list, Sign in navigation), run against the public site
  in Chromium
- Toolshop's `data-test` attributes used as test ids (`page.getByTestId('product-name')`)
- `baseURL` can be changed with the `BASE_URL` environment variable
- HTML report, plus a screenshot on failure and a trace on retry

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
npm run test:headed         # watch the browser
npm run test:ui             # Playwright's UI mode: pick tests, time-travel through each step
npm run report              # open the last HTML report
npm run typecheck           # TypeScript type check
BASE_URL=https://with-bugs.practicesoftwaretesting.com npm test   # another Toolshop instance
```

Against the "with bugs" version the heading check fails on purpose: that version's home page has no `<h1>`.

A failed test's trace can be opened from the HTML report, or with
`npx playwright show-trace test-results/<test-folder>/trace.zip`.

## Project structure

```
playwright.config.ts   test runner settings: test folder, baseURL, reporters, browsers
tsconfig.json          TypeScript settings for type checking
tests/                 test files (*.spec.ts)
```

## Roadmap

- [x] 0. Project setup: git, `.gitignore`, project notes
- [x] 1. Playwright + TypeScript setup, first test, HTML report, trace viewer
- [ ] 2. Toolshop running locally in Docker, configurable `baseURL`
- [ ] 3. ESLint + TypeScript type check
- [ ] 4. API tests
- [ ] 5. Page Objects + custom fixtures
- [ ] 6. Login state reuse
- [ ] 7. Test data created through the API
- [ ] 8. Data-driven tests
- [ ] 9. Network mocking
- [ ] 10. Accessibility checks (axe)
- [ ] 11. Visual comparison
- [ ] 12. Chrome, Firefox and WebKit; parallel runs; retries and traces
- [ ] 13. GitHub Actions with sharding and the HTML report as an artifact
- [ ] 14. Final README
- [ ] Later: experiment with Playwright's AI test agents (planner, generator, healer) on planted bugs and
  broken locators

## Test data

Only Toolshop's published demo accounts and made-up data are used. No real personal data.
