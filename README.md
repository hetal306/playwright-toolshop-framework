# Playwright Toolshop Framework

[![Tests](https://github.com/hetal306/playwright-toolshop-framework/actions/workflows/tests.yml/badge.svg)](https://github.com/hetal306/playwright-toolshop-framework/actions/workflows/tests.yml)

Test automation framework in **Playwright Test + TypeScript** for
[Toolshop](https://github.com/testsmith-io/practice-software-testing), the practice web shop for
testers by Testsmith (Angular UI, Laravel REST API).

## What works so far

- UI tests for the home page (shop header, product list, Sign in navigation) in Chromium
- Toolshop's `data-test` attributes used as test ids (`page.getByTestId('product-name')`)
- `baseURL` can be changed with the `BASE_URL` environment variable
- HTML report, plus a screenshot on failure and a trace on retry
- ESLint with TypeScript and Playwright rules (missing `await`, forgotten `test.only`, hard waits)
  and a TypeScript type check
- GitHub Actions: every push runs the type check and lint, starts Toolshop in Docker with a freshly
  seeded database, runs the tests against it and uploads the HTML report as an artifact

## Where the tests run

| Where | Toolshop instance | Why |
| --- | --- | --- |
| GitHub Actions | Toolshop release 2.5 in Docker (`compose.yaml`) | Own data, reset on every run |
| Local (Apple Silicon Mac) | Public site practicesoftwaretesting.com | Toolshop's API and UI images are built for amd64 only and crash under Docker's emulation on Apple Silicon |

The public site runs Toolshop's newest code, which is ahead of release 2.5, so tests only rely on what both have.

On an amd64 machine with Docker, Toolshop can also run locally:

```bash
npm run toolshop:up                              # start Toolshop and seed the database
BASE_URL=http://localhost:4200 npm test
npm run toolshop:down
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
npm run test:headed         # watch the browser
npm run test:ui             # Playwright's UI mode: pick tests, time-travel through each step
npm run report              # open the last HTML report
npm run typecheck           # TypeScript type check
npm run lint                # ESLint
BASE_URL=https://with-bugs.practicesoftwaretesting.com npm test   # another Toolshop instance
```

A failed test's trace can be opened from the HTML report, or with
`npx playwright show-trace test-results/<test-folder>/trace.zip`.

## Project structure

```
playwright.config.ts   test runner settings: test folder, baseURL, reporters, browsers
tsconfig.json          TypeScript settings for type checking
eslint.config.mjs      lint rules: JavaScript, typescript-eslint (type-aware), eslint-plugin-playwright
tests/                 test files (*.spec.ts)
compose.yaml           Toolshop in Docker: database, API, nginx, UI
docker/nginx.conf      nginx in front of the Toolshop API (port 8091)
.github/workflows/     CI pipeline
```

## Roadmap

- [x] 0. Project setup: git, `.gitignore`, project notes
- [x] 1. Playwright + TypeScript setup, first test, HTML report, trace viewer
- [x] 2. Toolshop in Docker in CI, configurable `baseURL`
- [x] 3. ESLint + TypeScript type check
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

## About Toolshop

Toolshop is made by [Testsmith](https://github.com/testsmith-io/practice-software-testing) and has its own
license. This repository contains no Toolshop code: CI pulls Testsmith's published Docker images.
