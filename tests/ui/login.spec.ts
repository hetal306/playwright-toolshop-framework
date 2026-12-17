import { test, expect } from '../../fixtures';

test.describe('Login form', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('new customer logs in and lands on their account page', async ({ registeredCustomer, loginPage, accountPage }) => {
    await loginPage.login(registeredCustomer.email, registeredCustomer.password);

    await expect(accountPage.title).toHaveText('My account');
    await expect(accountPage.header.userMenu).toHaveText(
      `${registeredCustomer.first_name} ${registeredCustomer.last_name}`,
    );
  });

  test('wrong password shows an error and stays on the login page', async ({
    page,
    registeredCustomer,
    loginPage,
  }) => {
    await loginPage.login(registeredCustomer.email, `${registeredCustomer.password}-wrong`);

    // Release 2.5 adds " Please try again." to the message; the public site does not.
    await expect(loginPage.error).toContainText('Invalid email or password');
    await expect(page).toHaveURL(/\/auth\/login$/);
  });
});
