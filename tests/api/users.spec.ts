import { test, expect } from '../../fixtures';
import { loginUser, registerUser } from '../../api/users';
import { unknownUser } from '../../test-data/accounts';
import { newCustomer } from '../../test-data/users';
import type { LoginResponse, UserProfile, ValidationErrors } from './types';

test.describe('Users API: registration, login and profile', () => {
  test('new customer logs in and reads their own profile with the token', async ({ request, registeredCustomer }) => {
    const login = await loginUser(request, registeredCustomer.email, registeredCustomer.password);

    expect(login.status()).toBe(200);
    const token = (await login.json()) as LoginResponse;
    expect(token.token_type).toBe('bearer');
    expect(token.access_token).not.toBe('');
    expect(token.expires_in).toBeGreaterThan(0);

    const me = await request.get('/users/me', {
      headers: { Authorization: `Bearer ${token.access_token}` },
    });

    expect(me.status()).toBe(200);
    const profile = (await me.json()) as UserProfile;
    expect(profile).toMatchObject({
      email: registeredCustomer.email,
      first_name: registeredCustomer.first_name,
      last_name: registeredCustomer.last_name,
    });
  });

  test('registering an e-mail that already exists is rejected with 409', async ({ request, registeredCustomer }) => {
    const duplicate = await registerUser(request, { ...newCustomer(), email: registeredCustomer.email });

    expect(duplicate.status()).toBe(409);
    expect((await duplicate.json()) as ValidationErrors).toEqual({
      email: ['A customer with this email address already exists.'],
    });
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
