import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Automation Practice smoke tests', () => {
  test('login page renders with required controls', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/login`);

    await expect(page).toHaveTitle('Automation Practice');
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByLabel('Username')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
  });

  test('invalid login shows an error', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/login`);
    await page.getByLabel('Username').fill('invalid');
    await page.getByLabel('Password').fill('invalid');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByRole('alert')).toHaveText('Invalid credentials');
  });

  test('inventory API returns a typed contract', async ({ request, baseURL }) => {
    const response = await request.get(`${baseURL}/api/items`);

    expect(response.ok()).toBeTruthy();
    const items = (await response.json()) as Array<{
      id: number;
      name: string;
      availability: string;
    }>;
    expect(items).toHaveLength(3);
    expect(items.map((item) => item.name)).toEqual(['Laptop', 'Keyboard', 'Monitor']);
    expect(items.every((item) => ['in-stock', 'backordered'].includes(item.availability))).toBe(
      true,
    );
  });

  test('login page passes automated accessibility checks', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/login`);
    const results = await new AxeBuilder({ page }).analyze();

    expect(results.violations).toEqual([]);
  });
});
