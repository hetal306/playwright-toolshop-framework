import { defineConfig, devices } from '@playwright/test';
import { apiUrl, baseUrl } from './utils/env';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  // The retry records a trace, but a test that only passes on a retry still turns CI red.
  failOnFlakyTests: isCI,
  // CI runs the tests on several machines; their partial (blob) reports are merged into one HTML report.
  reporter: isCI ? [['list'], ['blob']] : [['list'], ['html', { open: 'never' }]],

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
    {
      name: 'firefox',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { ...devices['Desktop Safari'] },
    },
    // Reference images show Toolshop 2.5 rendered on the CI's Linux. The public site has other styles and
    // macOS draws fonts differently, so comparing anywhere else would always fail.
    ...(isCI
      ? [
          {
            name: 'visual',
            testDir: './tests/visual',
            snapshotPathTemplate: '{testDir}/references/{arg}{ext}',
            expect: { toHaveScreenshot: { stylePath: './tests/visual/hide-widgets.css' } },
            use: { ...devices['Desktop Chrome'] },
          },
        ]
      : []),
  ],
});
