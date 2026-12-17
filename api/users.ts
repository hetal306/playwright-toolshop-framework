import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { NewUser } from '../test-data/users';
import { apiUrl } from '../utils/env';

/** POST /users/login. Returns the response so the caller asserts the status. */
export async function loginUser(request: APIRequestContext, email: string, password: string): Promise<APIResponse> {
  return request.post(`${apiUrl}/users/login`, {
    data: { email, password },
    headers: { Accept: 'application/json' },
  });
}

/** POST /users/register. Returns the response so the caller asserts the status. */
export async function registerUser(request: APIRequestContext, user: NewUser): Promise<APIResponse> {
  return request.post(`${apiUrl}/users/register`, {
    data: user,
    headers: { Accept: 'application/json' },
  });
}
