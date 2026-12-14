import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../src/support/fixture.js';

test.describe('Secure area suite', () => {
  test('inventory search filters products', { tag: '@regression' }, async ({ login, page }) => {
    await login('tomsmith', 'SuperSecretPassword!');

    const search = page.getByLabel('Search inventory');
    await search.fill('key');

    await expect(page.getByText('Keyboard - in stock')).toBeVisible();
    await expect(page.getByText('Laptop - in stock')).toBeHidden();
    await expect(page.getByText('Monitor - backordered')).toBeHidden();
  });

  test(
    'secure area passes automated accessibility checks',
    { tag: '@a11y' },
    async ({ login, page }) => {
      await login('tomsmith', 'SuperSecretPassword!');

      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    },
  );

  test(
    'inventory API and UI agree on product availability',
    { tag: '@integration' },
    async ({ login, page, request, baseURL }) => {
      await login('tomsmith', 'SuperSecretPassword!');

      const response = await request.get(`${baseURL}/api/items`);
      const items = (await response.json()) as Array<{ name: string; availability: string }>;

      for (const item of items) {
        await expect(
          page.getByText(new RegExp(`${item.name}.*${item.availability.replace('-', ' ')}`)),
        ).toBeVisible();
      }
    },
  );
});
