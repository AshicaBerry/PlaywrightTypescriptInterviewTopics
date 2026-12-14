import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Advanced UI: login accessibility scan', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations).toEqual([]);
});

test('Advanced UI: responsive mobile viewport', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseURL}/login`);
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  await expect(page.getByLabel('Username')).toBeVisible();
});
