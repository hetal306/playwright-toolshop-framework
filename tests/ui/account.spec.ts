import { test, expect } from '../../fixtures/pages';
import { testCustomerName } from '../../test-data/users';
import { customerStateFile } from '../../utils/auth-state';

test.describe('My account', () => {
  test.describe('logged in', () => {
    test.use({ storageState: customerStateFile });

    test('customer sees their account page and their name in the menu', async ({ page, accountPage }) => {
      await accountPage.open();

      // Title first: /account is briefly the URL even for a guest, until the page has asked the API who is
      // logged in and redirects to the login page.
      await expect(accountPage.title).toHaveText('My account');
      await expect(page).toHaveURL(/\/account$/);
      await expect(accountPage.header.userMenu).toHaveText(`${testCustomerName.first} ${testCustomerName.last}`);
      await expect(accountPage.header.signInLink).toBeHidden();
    });
  });

  test.describe('guest', () => {
    test('is sent to the login page', async ({ page, accountPage, loginPage }) => {
      await accountPage.open();

      await expect(page).toHaveURL(/\/auth\/login$/);
      await expect(loginPage.heading).toBeVisible();
    });
  });
});
