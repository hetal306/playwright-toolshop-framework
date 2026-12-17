import { test as setup, expect } from '../../fixtures';
import { customerStateFile } from '../../utils/auth-state';

setup('register a new customer and save its login', async ({ page, registeredCustomer, loginPage, accountPage }) => {
  await loginPage.open();
  await loginPage.login(registeredCustomer.email, registeredCustomer.password);
  await expect(page).toHaveURL(/\/account$/);
  await expect(accountPage.header.userMenu).toBeVisible();

  await page.context().storageState({ path: customerStateFile });
});
