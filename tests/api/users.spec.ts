import { test, expect } from '@playwright/test';
import { demoCustomer, unknownUser } from '../../test-data/accounts';
import type { LoginResponse, UserProfile } from './types';

test.describe('Users API: login and profile', () => {
  test('customer logs in and reads their own profile with the token', async ({ request }) => {
    const login = await request.post('/users/login', { data: demoCustomer });

    expect(login.status()).toBe(200);
    const token = (await login.json()) as LoginResponse;
    expect(token.token_type).toBe('bearer');
    expect(token.access_token).not.toBe('');
    expect(token.expires_in).toBeGreaterThan(0);

    const me = await request.get('/users/me', {
      headers: { Authorization: `Bearer ${token.access_token}` },
    });

    expect(me.status()).toBe(200);
    // Only the e-mail: on the public site anyone can edit the demo customer's name and address.
    const profile = (await me.json()) as UserProfile;
    expect(profile.email).toBe(demoCustomer.email);
  });

  test('login with an unknown e-mail is rejected with 401', async ({ request }) => {
    const login = await request.post('/users/login', { data: unknownUser });

    expect(login.status()).toBe(401);
    expect(await login.json()).toEqual({ error: 'Unauthorized' });
  });

  test('profile without a token is rejected with 401', async ({ request }) => {
    const me = await request.get('/users/me');

    expect(me.status()).toBe(401);
    expect(await me.json()).toEqual({ message: 'Unauthorized' });
  });
});
