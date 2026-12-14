import { test, expect } from '@playwright/test';

test('Beginner API: valid login returns token', async ({ request, baseURL }) => {
  const response = await request.post(`${baseURL}/api/login`, {
    data: { username: 'tomsmith', password: 'SuperSecretPassword!' },
  });
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ authenticated: true, token: 'demo-token' });
});
