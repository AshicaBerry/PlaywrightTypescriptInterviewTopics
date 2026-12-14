import { test, expect } from '@playwright/test';

test('Intermediate UI: dynamic content with retrying assertion', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/dynamic`);
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByText('Hello World!', { exact: true })).toBeVisible({ timeout: 3000 });
});

test('Intermediate UI: network response updates content', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/network`);
  await page.getByRole('button', { name: 'Load inventory' }).click();
  await expect(page.getByText('Laptop, Keyboard, Monitor')).toBeVisible();
});
