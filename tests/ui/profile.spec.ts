import { test, expect } from '../../fixtures';

test('profile page shows the data the customer registered with', async ({ loggedInCustomer, profilePage }) => {
  await profilePage.open();

  await expect(profilePage.title).toHaveText('Profile');
  await expect(profilePage.firstName).toHaveValue(loggedInCustomer.first_name);
  await expect(profilePage.lastName).toHaveValue(loggedInCustomer.last_name);
  await expect(profilePage.email).toHaveValue(loggedInCustomer.email);
  await expect(profilePage.city).toHaveValue(loggedInCustomer.address.city);
});
