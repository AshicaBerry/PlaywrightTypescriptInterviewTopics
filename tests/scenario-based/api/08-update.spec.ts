import { test, expect } from '@playwright/test';

test('Intermediate API: PATCH customer update', async ({ request, baseURL }) => {
  const created = await request.post(`${baseURL}/api/customers`, {
    data: { username: `patch_${Date.now()}`, email: `patch_${Date.now()}@example.test` },
  });
  const body = (await created.json()) as { id: string };

  const updated = await request.patch(`${baseURL}/api/customers/${body.id}`, {
    data: { email: 'updated@example.test' },
  });
  expect(updated.status()).toBe(200);
  expect(await updated.json()).toMatchObject({ id: body.id, email: 'updated@example.test' });

  await request.delete(`${baseURL}/api/customers/${body.id}`);
});
