import { test, expect } from '@playwright/test';

test('Beginner API: response content type and headers', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/items`);
  expect(response.headers()['content-type']).toContain('application/json');
  expect(response.ok()).toBe(true);
});
