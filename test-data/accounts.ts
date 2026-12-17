// Made up: no Toolshop instance has this user. Failed logins only ever use made-up or own fresh users:
// Toolshop locks non-admin accounts after too many failed attempts, and on the public site the published
// demo accounts are shared with everyone.
export const unknownUser = {
  email: 'nobody.here@example.com',
  password: 'not-a-real-password',
} as const;
