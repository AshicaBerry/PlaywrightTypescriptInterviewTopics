import { test, expect } from '@playwright/test';

test('Beginner UI: logout prevents visible secure session', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);
  await page.getByLabel('Username').fill('tomsmith');
  await page.getByLabel('Password').fill('SuperSecretPassword!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Log out' }).click();

  await expect(page).toHaveURL(`${baseURL}/logout`);
  await expect(page.getByRole('heading', { name: 'Logged out' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Login again' })).toBeVisible();
});
