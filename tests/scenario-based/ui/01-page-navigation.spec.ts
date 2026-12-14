import { test, expect } from '@playwright/test';

test.describe('Beginner UI: navigation and page structure', () => {
  test('login page title and heading are visible', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/login`);
    await expect(page).toHaveTitle('Automation Practice');
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  });

  test('direct navigation to secure area remains a URL concern', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/secure`);
    await expect(page).toHaveURL(`${baseURL}/secure`);
  });
});
