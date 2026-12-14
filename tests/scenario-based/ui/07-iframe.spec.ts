import { test, expect } from '@playwright/test';

test('Intermediate UI: frame locator handling', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/iframe`);
  const frame = page.frameLocator('iframe[title="Interview frame"]');
  const input = frame.getByLabel('Frame input');

  await input.fill('Frame interview answer');
  await expect(input).toHaveValue('Frame interview answer');
});
