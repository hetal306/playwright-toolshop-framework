import { defineConfig, devices } from '@playwright/test';
import { apiUrl, baseUrl } from './utils/env';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: baseUrl,
    // Toolshop marks its elements with data-test="...", not Playwright's default data-testid.
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: apiUrl,
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
    {
      // Registers a fresh made-up customer and saves its login (utils/auth-state.ts).
      // Toolshop's token lives 5 minutes and the UI never refreshes it, so it runs at the start of every run.
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /.*\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
