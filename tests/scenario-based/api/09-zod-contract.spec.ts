import { test, expect } from '@playwright/test';
import { z } from 'zod';

const inventorySchema = z.array(
  z.object({
    id: z.number(),
    name: z.string(),
    availability: z.enum(['in-stock', 'backordered']),
  }),
);

test('Advanced API: runtime Zod contract validation', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/items`);
  const parsed = inventorySchema.safeParse(await response.json());
  expect(response.status()).toBe(200);
  expect(parsed.success).toBe(true);
});
