import { test as base, expect } from '@playwright/test';
import { loginUser, registerUser } from '../api/users';
import { newCustomer, type NewUser } from '../test-data/users';

interface TestData {
  /** A new made-up customer, registered through the API. Not logged in. */
  registeredCustomer: NewUser;
  /** Like registeredCustomer, and the test's browser is already logged in as this customer. */
  loggedInCustomer: NewUser;
}

interface LoginResponse {
  access_token: string;
}

export const test = base.extend<TestData>({
  registeredCustomer: async ({ request }, use) => {
    const customer = newCustomer();
    const response = await registerUser(request, customer);
    expect(response.status(), await response.text()).toBe(201);
    await use(customer);
  },

  loggedInCustomer: async ({ request, page, registeredCustomer }, use) => {
    const response = await loginUser(request, registeredCustomer.email, registeredCustomer.password);
    expect(response.status(), await response.text()).toBe(200);
    const { access_token } = (await response.json()) as LoginResponse;
    // Toolshop's UI reads the login token from localStorage 'auth-token'; set it before any page loads.
    await page.addInitScript((token) => localStorage.setItem('auth-token', token), access_token);
    await use(registeredCustomer);
  },
});
