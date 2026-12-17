import { test, expect } from '../../fixtures';

type ErrorField = 'emailError' | 'passwordError';

interface ValidationCase {
  name: string;
  email: string;
  password: string;
  errorShownIn: ErrorField;
  message: string;
}

const otherField: Record<ErrorField, ErrorField> = { emailError: 'passwordError', passwordError: 'emailError' };

// Same texts on the public site and in release 2.5. The password rule is 3–40 characters in the login form.
const validationCases: ValidationCase[] = [
  {
    name: 'empty e-mail',
    email: '',
    password: 'some-password',
    errorShownIn: 'emailError',
    message: 'Email is required',
  },
  {
    name: 'e-mail without @',
    email: 'not-an-email',
    password: 'some-password',
    errorShownIn: 'emailError',
    message: 'Email format is invalid',
  },
  {
    name: 'empty password',
    email: 'someone@example.com',
    password: '',
    errorShownIn: 'passwordError',
    message: 'Password is required',
  },
  {
    name: 'password shorter than 3 characters',
    email: 'someone@example.com',
    password: 'ab',
    errorShownIn: 'passwordError',
    message: 'Password length is invalid',
  },
];

test.describe('Login form validation', () => {
  for (const { name, email, password, errorShownIn, message } of validationCases) {
    test(`${name}: shows "${message}" and does not log in`, async ({ page, loginPage }) => {
      await loginPage.open();
      await loginPage.login(email, password);

      await expect(loginPage[errorShownIn]).toHaveText(message);
      await expect(loginPage[otherField[errorShownIn]]).toBeHidden();
      await expect(loginPage.error).toBeHidden();
      await expect(page).toHaveURL(/\/auth\/login$/);
    });
  }
});
