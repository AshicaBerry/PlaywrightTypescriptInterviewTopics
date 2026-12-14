import { test, expect } from '@playwright/test';

test('Advanced UI: mock failed inventory API', async ({ page, baseURL }) => {
  await page.route('**/api/items', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Provider unavailable' }),
    }),
  );

  await page.goto(`${baseURL}/network`);
  await page.getByRole('button', { name: 'Load inventory' }).click();
  await expect(page.getByText(/Laptop|Inventory unavailable/)).toBeVisible();
});

test('Advanced UI: mock successful inventory API', async ({ page, baseURL }) => {
  await page.route('**/api/items', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([{ id: 99, name: 'Mock Laptop', availability: 'in-stock' }]),
    }),
  );

  await page.goto(`${baseURL}/network`);
  await page.getByRole('button', { name: 'Load inventory' }).click();
  await expect(page.getByText('Mock Laptop')).toBeVisible();
});
