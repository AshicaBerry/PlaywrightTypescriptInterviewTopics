import { test, expect } from '@playwright/test';

test('Intermediate API: missing resource returns not found', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/customers/customer-does-not-exist`);
  expect(response.status()).toBe(404);
  expect(await response.json()).toMatchObject({ error: 'Customer not found' });
});
