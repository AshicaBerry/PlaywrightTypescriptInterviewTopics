import { test, expect } from '@playwright/test';

test('Beginner API: required customer fields validation', async ({ request, baseURL }) => {
  const response = await request.post(`${baseURL}/api/customers`, { data: {} });
  expect(response.status()).toBe(400);
  expect(await response.json()).toMatchObject({ error: 'username and email are required' });
});
