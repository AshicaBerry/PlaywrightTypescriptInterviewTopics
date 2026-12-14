import { test, expect } from '../src/support/fixture.js';

test.describe('Login suite', () => {
  test('valid login opens secure area', { tag: '@smoke' }, async ({ login, secureAreaPage }) => {
    await login('tomsmith', 'SuperSecretPassword!');

    await expect(secureAreaPage.heading).toBeVisible();
    await secureAreaPage.expectLoaded('tomsmith');
    await expect(secureAreaPage.inventory).toBeVisible();
  });

  test(
    'logout returns to logged-out state',
    { tag: '@smoke' },
    async ({ login, secureAreaPage, page, baseURL }) => {
      await login('tomsmith', 'SuperSecretPassword!');
      await secureAreaPage.logoutAndExpectLoggedOut();

      await expect(page).toHaveURL(`${baseURL}/logout`);
    },
  );
});
