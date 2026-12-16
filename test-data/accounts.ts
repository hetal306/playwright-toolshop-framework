// Demo accounts published in Toolshop's README. On the public site they are shared with everyone:
// never change their data, and never use them for failed logins (Toolshop locks non-admin accounts
// after too many failed attempts).
export const demoCustomer = {
  email: 'customer@practicesoftwaretesting.com',
  password: 'welcome01',
} as const;

// Made up: no Toolshop instance has this user, so failed logins with it lock nobody out.
export const unknownUser = {
  email: 'nobody.here@example.com',
  password: 'not-a-real-password',
} as const;
