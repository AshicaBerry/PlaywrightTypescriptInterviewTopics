import { test, expect, APIRequestContext } from '@playwright/test';

async function waitForHealthy(request: APIRequestContext, baseURL: string): Promise<void> {
  let lastStatus = 0;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await request.get(`${baseURL}/api/status`);
    lastStatus = response.status();
    if (response.ok()) return;
    await new Promise((resolve) => setTimeout(resolve, 100 * (attempt + 1)));
  }
  throw new Error(`Service was unhealthy. Last status: ${lastStatus}`);
}

test('Advanced API: bounded health retry', async ({ request, baseURL }) => {
  await waitForHealthy(request, baseURL ?? 'http://127.0.0.1:4173');
  expect(true).toBe(true);
});
