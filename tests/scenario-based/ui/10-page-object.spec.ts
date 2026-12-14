import { test, expect } from '../../../src/support/fixture.js';

test('Intermediate UI: custom fixture and Page Object login', async ({
  loginPage,
  secureAreaPage,
  baseURL,
}) => {
  await loginPage.open(baseURL ?? 'http://127.0.0.1:4173');
  await loginPage.login('tomsmith', 'SuperSecretPassword!');

  await expect(secureAreaPage.heading).toBeVisible();
  await secureAreaPage.expectLoaded('tomsmith');
});
