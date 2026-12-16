import { test, expect } from '@playwright/test';
import type { Status } from './types';

test('GET /status reports the Toolshop API and its version', async ({ request }) => {
  const response = await request.get('/status');

  expect(response.status()).toBe(200);
  const body = (await response.json()) as Status;
  expect(body.app_name).toBe('Toolshop');
  expect(body.version).toMatch(/^\d+\.\d+$/);
});
