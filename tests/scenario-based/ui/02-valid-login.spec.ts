import { test, expect } from '@playwright/test';

test('Beginner UI: valid login opens secure area', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);
  await page.getByLabel('Username').fill('tomsmith');
  await page.getByLabel('Password').fill('SuperSecretPassword!');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(`${baseURL}/secure`);
  await expect(page.getByRole('heading', { name: 'Secure Area' })).toBeVisible();
  await expect(page.getByText('Welcome, tomsmith!')).toBeVisible();
});
