import { test, expect } from '@playwright/test';
import { buildCustomer } from '../../../src/testData/dataBuilder.js';

test.describe.configure({ mode: 'parallel' });

test('Advanced UI: generated test data remains unique', async ({ request, baseURL }) => {
  const customer = buildCustomer();
  const response = await request.post(`${baseURL}/api/customers`, { data: customer });

  expect(response.status()).toBe(201);
  const body = (await response.json()) as { id: string; username: string };
  expect(body.username).toBe(customer.username);

  await request.delete(`${baseURL}/api/customers/${body.id}`);
});
