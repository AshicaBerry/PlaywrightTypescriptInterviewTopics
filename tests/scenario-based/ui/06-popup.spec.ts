import { test, expect } from '@playwright/test';

test('Intermediate UI: popup and new page handling', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/popup`);
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Open popup' }).click();
  const popup = await popupPromise;

  await popup.waitForLoadState('domcontentloaded');
  await expect(popup.getByRole('heading', { name: 'Popup Window' })).toBeVisible();
  await popup.close();
  await expect(page.getByRole('heading', { name: 'Popup Practice' })).toBeVisible();
});
