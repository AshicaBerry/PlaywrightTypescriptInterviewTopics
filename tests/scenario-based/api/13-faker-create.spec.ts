import { test, expect } from '@playwright/test';
import { buildCustomer } from '../../../src/testData/dataBuilder.js';

test('Intermediate API: Faker data builder creates unique customer', async ({
  request,
  baseURL,
}) => {
  const customer = buildCustomer();
  const response = await request.post(`${baseURL}/api/customers`, { data: customer });

  expect(response.status()).toBe(201);
  const body = (await response.json()) as { id: string; username: string; email: string };
  expect(body.username).toBe(customer.username);
  expect(body.email).toBe(customer.email);
  await request.delete(`${baseURL}/api/customers/${body.id}`);
});
