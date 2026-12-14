import { test, expect } from '@playwright/test';

test('Advanced UI: browser context and browser name are available', async ({
  page,
  browserName,
  baseURL,
}) => {
  await page.goto(`${baseURL}/login`);
  expect(['chromium', 'firefox', 'webkit']).toContain(browserName);
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
});
