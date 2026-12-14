import { test, expect } from '@playwright/test';

test('Intermediate API: create retrieve and delete customer', async ({ request, baseURL }) => {
  const unique = Date.now().toString();
  const created = await request.post(`${baseURL}/api/customers`, {
    data: { username: `customer_${unique}`, email: `customer_${unique}@example.test` },
  });
  expect(created.status()).toBe(201);

  const body = (await created.json()) as { id: string; username: string };
  const retrieved = await request.get(`${baseURL}/api/customers/${body.id}`);
  expect(retrieved.status()).toBe(200);
  expect(await retrieved.json()).toMatchObject({ id: body.id, username: body.username });

  const deleted = await request.delete(`${baseURL}/api/customers/${body.id}`);
  expect(deleted.status()).toBe(204);
  expect((await request.get(`${baseURL}/api/customers/${body.id}`)).status()).toBe(404);
});
