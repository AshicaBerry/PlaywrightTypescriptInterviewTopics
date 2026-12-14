import { test, expect } from '@playwright/test';

test.describe('Intermediate UI: form controls', () => {
  test('checkbox dropdown and email validation', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/forms`);
    await page.getByRole('checkbox', { name: 'I agree' }).check();
    await page.getByLabel('Country').selectOption('india');
    await page.getByLabel('Email').fill('candidate@example.test');
    await page.getByRole('button', { name: 'Submit form' }).click();

    await expect(page.getByRole('status')).toHaveText('Form submitted');
  });

  test('missing terms produces validation result', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/forms`);
    await page.getByLabel('Country').selectOption('usa');
    await page.getByLabel('Email').fill('candidate@example.test');
    await page.getByRole('button', { name: 'Submit form' }).click();

    await expect(page.getByRole('status')).toHaveText('Form has validation errors');
  });
});
