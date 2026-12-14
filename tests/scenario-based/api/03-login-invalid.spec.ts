import { test, expect } from '@playwright/test';

test('Beginner API: invalid login returns unauthorized', async ({ request, baseURL }) => {
  const response = await request.post(`${baseURL}/api/login`, {
    data: { username: 'invalid', password: 'invalid' },
  });
  expect(response.status()).toBe(401);
  expect(await response.json()).toMatchObject({
    authenticated: false,
    error: 'Invalid credentials',
  });
});
