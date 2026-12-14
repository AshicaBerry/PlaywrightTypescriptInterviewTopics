import { test, expect } from '@playwright/test';

test('Beginner UI: invalid login shows an accessible error', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);
  await page.getByLabel('Username').fill('invalid');
  await page.getByLabel('Password').fill('invalid');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(`${baseURL}/login`);
  await expect(page.getByRole('alert')).toHaveText('Invalid credentials');
  await expect(page.getByRole('heading', { name: 'Secure Area' })).toBeHidden();
});
