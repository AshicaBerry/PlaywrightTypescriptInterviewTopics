import { test, expect } from '@playwright/test';

test('Intermediate UI: file upload', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/upload`);
  await page.getByLabel('Choose file').setInputFiles({
    name: 'candidate.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Interview candidate'),
  });
  await page.getByRole('button', { name: 'Upload' }).click();
  await expect(page.getByRole('status')).toHaveText('Uploaded candidate.txt');
});

test('Intermediate UI: file download', async ({ page, baseURL }) => {
  const downloadPromise = page.waitForEvent('download');
  await page.goto(`${baseURL}/download`).catch(() => undefined);
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('interview.txt');
});
