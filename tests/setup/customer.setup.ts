import { test as setup, expect } from '../../fixtures/pages';
import { registerUser } from '../../api/users';
import { newCustomer } from '../../test-data/users';
import { customerStateFile } from '../../utils/auth-state';

setup('register a new customer and save its login', async ({ page, request, loginPage, accountPage }) => {
  const customer = newCustomer();
  const registration = await registerUser(request, customer);
  expect(registration.status(), await registration.text()).toBe(201);

  await loginPage.open();
  await loginPage.login(customer.email, customer.password);
  await expect(page).toHaveURL(/\/account$/);
  await expect(accountPage.header.userMenu).toBeVisible();

  await page.context().storageState({ path: customerStateFile });
});
