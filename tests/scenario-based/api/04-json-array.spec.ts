import { test, expect } from '@playwright/test';

test('Beginner API: inventory JSON array', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/items`);
  const items = (await response.json()) as Array<{
    id: number;
    name: string;
    availability: string;
  }>;

  expect(response.status()).toBe(200);
  expect(items).toHaveLength(3);
  expect(items.map((item) => item.name)).toEqual(['Laptop', 'Keyboard', 'Monitor']);
  expect(
    items.every((item) => item.availability === 'in-stock' || item.availability === 'backordered'),
  ).toBe(true);
});
