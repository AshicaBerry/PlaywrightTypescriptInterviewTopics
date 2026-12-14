import { test, expect } from '@playwright/test';

test('Advanced API: full CRUD and idempotent cleanup contract', async ({ request, baseURL }) => {
  const unique = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const create = await request.post(`${baseURL}/api/customers`, {
    data: { username: `crud_${unique}`, email: `crud_${unique}@example.test` },
  });
  const created = (await create.json()) as { id: string };

  const read = await request.get(`${baseURL}/api/customers/${created.id}`);
  expect(read.status()).toBe(200);

  const patch = await request.patch(`${baseURL}/api/customers/${created.id}`, {
    data: { email: `updated_${unique}@example.test` },
  });
  expect(patch.status()).toBe(200);

  expect((await request.delete(`${baseURL}/api/customers/${created.id}`)).status()).toBe(204);
  expect((await request.delete(`${baseURL}/api/customers/${created.id}`)).status()).toBe(404);
});
