import { test, expect } from '@playwright/test';

test('Beginner API: health status endpoint', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/status`);
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: 'ok', service: 'automation-demo' });
});
