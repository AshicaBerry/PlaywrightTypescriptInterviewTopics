import { test, expect } from '@playwright/test';

test.describe('Intermediate UI: JavaScript dialogs', () => {
  test('accept alert and verify result', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/alerts`);
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('alert');
      await dialog.accept();
    });
    await page.getByRole('button', { name: 'Show alert' }).click();
    await expect(page.getByRole('status')).toHaveText('Alert handled');
  });

  test('dismiss confirm and verify result', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/alerts`);
    page.once('dialog', (dialog) => dialog.dismiss());
    await page.getByRole('button', { name: 'Show confirm' }).click();
    await expect(page.getByRole('status')).toHaveText('Cancelled');
  });

  test('enter prompt text and verify result', async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/alerts`);
    page.once('dialog', (dialog) => dialog.accept('Ashica'));
    await page.getByRole('button', { name: 'Show prompt' }).click();
    await expect(page.getByRole('status')).toHaveText('Ashica');
  });
});
