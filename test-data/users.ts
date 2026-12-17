import { randomUUID } from 'node:crypto';

export interface NewUser {
  first_name: string;
  last_name: string;
  dob: string;
  phone: string;
  email: string;
  password: string;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  };
}

/** The name every made-up customer gets; only the e-mail and password are unique. */
export const testCustomerName = { first: 'Test', last: 'Customer' } as const;

/**
 * A made-up customer that does not exist yet. Toolshop's registration rules: unique e-mail, age 18–75,
 * password with upper and lower case, digit and symbol that is NOT in a known data breach (the API
 * checks haveibeenpwned), so the password is random.
 */
export function newCustomer(): NewUser {
  const id = randomUUID();
  return {
    first_name: testCustomerName.first,
    last_name: testCustomerName.last,
    dob: '1990-01-15',
    phone: '0123456789',
    email: `pw-${id}@example.com`,
    password: `Pw-${id.slice(0, 12)}-X9!`,
    address: {
      street: 'Teststrasse 1',
      city: 'Musterstadt',
      state: 'Musterland',
      country: 'DE',
      postal_code: '12345',
    },
  };
}
