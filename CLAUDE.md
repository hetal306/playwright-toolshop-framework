# CLAUDE.md — Playwright Toolshop Framework

Context for Claude Code. Read this first in every session.

## What this project is

A test automation framework in **Playwright Test + TypeScript** for **Toolshop**, the open-source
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
- Published demo accounts (from Toolshop's README; the ONLY real-looking accounts allowed in this repo):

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
- **API/UI images are amd64 only** → emulated on Apple Silicon (slower); native on GitHub Actions runners.

## Decisions

- **Run Toolshop in Docker locally and in CI** (decided Dec 2026): fresh seeded DB per run, safe for
  parallel runs and sharding, stable for visual comparison, lets us switch to the with-bugs version or
  plant our own bugs. `baseURL` comes from configuration, so the same suite can also run against the
  public site as a smoke check.
- **Design for the AI-agent experiment from the start:** all locators live in Page Objects; assertions
  check what the user should see (texts, totals, states), not only "element exists"; one setting
  switches `sprint5` ↔ `sprint5-with-bugs`. Then a "healed" test that now passes against a real bug
  can be told apart from a correct repair.

## Tech stack (versions checked online, Dec 2026)

| Layer | Choice |
| --- | --- |
| Runtime | Node.js 26 LTS (26.15.0) via Homebrew |
| Test runner | @playwright/test 1.66.0 |
| Language | TypeScript **6.0.x** — not 7.x: typescript-eslint 8.76 supports TypeScript < 6.1 only |
| Lint | ESLint 10.x, typescript-eslint 8.76, eslint-plugin-playwright 2.12 |
| Accessibility | @axe-core/playwright 4.14 |
| App under test | Toolshop in Docker Compose (see above) |
| CI | GitHub Actions |
| Package manager | npm (commit `package-lock.json`, CI uses `npm ci`) |

## Current state — Step 0 done, Step 1 next (Dec 2026)

Repo: `playwright-toolshop-framework`, local only so far (not on GitHub yet), branch `main`.

- Step 0: git repo with repo-local identity, `.gitignore`, CLAUDE.md, CLAUDE.local.md (git-ignored),
  first README.

## NEXT STEP: Step 1 — Playwright setup and first test

Node.js, `npm init`, @playwright/test + browsers, `tsconfig.json`, `playwright.config.ts`, first test
against the public site, HTML report, trace viewer.

## Roadmap

0. Git, `.gitignore`, CLAUDE.md, CLAUDE.local.md, README ✅
1. Playwright + TypeScript setup, first test, HTML report, trace viewer
2. Toolshop in Docker (own compose file, seeded DB, wait-until-ready), `baseURL` from env
3. ESLint + TypeScript type check
4. First API tests (`request` fixture): status, products, login
5. Page Objects + custom fixtures
6. Auth state reuse (`storageState`)
7. Test data via API (new user per test), then UI
8. Data-driven tests (login cases, search, filters, sorting)
9. Network mocking (`page.route`)
10. Accessibility checks (axe)
11. Visual comparison (stable areas, Linux baselines)
12. Chrome/Firefox/WebKit, parallel workers, retries, trace on first retry
13. GitHub Actions: Toolshop in Docker, lint, sharding, merged HTML report as artifact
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
gh auth status                # must show hetal306 as active before a push
git config --local --list     # repo-only identity
```
