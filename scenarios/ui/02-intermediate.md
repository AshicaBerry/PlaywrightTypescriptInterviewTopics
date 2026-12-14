# UI Intermediate Scenario Questions

## Scenario 1: Implement Page Objects

**Question:** Refactor direct selectors into a maintainable Page Object Model.

**Detailed answer:**

- Locators belong in one page class.
- Workflows should expose business operations.
- Tests should own assertions, except page invariants.
- Keep Page Objects small and composable.

```typescript
import { test, expect, Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByLabel('Username');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }

  async open(baseURL: string): Promise<void> {
    await this.page.goto(`${baseURL}/login`);
  }

  async login(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}

test('login uses Page Object', async ({ page, baseURL }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open(baseURL ?? 'http://127.0.0.1:4173');
  await loginPage.login('tomsmith', 'SuperSecretPassword!');
  await expect(page).toHaveURL(/\/secure$/);
});
```

**Follow-up:** What makes a Page Object an anti-pattern?

**Answer:** One class that mirrors every DOM element, contains thousands of methods, asserts unrelated behavior, duplicates application internals, or does not match real user workflows.

---

## Scenario 2: Custom fixtures

**Question:** Create a fixture that supplies a Page Object and login function.

```typescript
import { test as base, expect } from '@playwright/test';
import { LoginPage } from './src/pages/LoginPage.js';

type Fixtures = {
  loginPage: LoginPage;
  login: (username: string, password: string) => Promise<void>;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  login: async ({ loginPage, baseURL }, use) => {
    await use(async (username, password) => {
      await loginPage.open(baseURL ?? 'http://127.0.0.1:4173');
      await loginPage.login(username, password);
    });
  },
});

export { expect };
```

**Detailed answer:** Fixtures provide dependency injection and setup/teardown lifecycle. They reduce constructor repetition and make test dependencies explicit.

**Teardown example:**

```typescript
customer: async ({ api }, use) => {
  const customer = await api.createCustomer();
  await use(customer);
  await api.deleteCustomer(customer.id);
},
```

---

## Scenario 3: Popup handling

**Question:** Open a new tab, assert it, and return to the original tab.

```typescript
import { test, expect } from '@playwright/test';

test('popup opens in another page', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/windows');

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Click Here' }).click();
  const popup = await popupPromise;

  await popup.waitForLoadState('domcontentloaded');
  await expect(popup.getByRole('heading', { name: 'New Window' })).toBeVisible();

  await popup.close();
  await expect(page).toHaveTitle(/The Internet/);
});
```

**Production concern:** Verify the opener relationship, URL, permissions, and token propagation. Do not rely on window index order.

---

## Scenario 4: Network response assertion

**Question:** Verify inventory filtering uses `/api/items` and UI renders the response.

```typescript
import { test, expect } from '@playwright/test';

test('inventory UI follows API response', async ({ page, request, baseURL }) => {
  await page.goto(`${baseURL}/login`);
  await page.getByLabel('Username').fill('tomsmith');
  await page.getByLabel('Password').fill('SuperSecretPassword!');
  await page.getByRole('button', { name: 'Sign in' }).click();

  const response = await request.get(`${baseURL}/api/items`);
  const items = (await response.json()) as Array<{ name: string }>;

  for (const item of items) {
    await expect(page.getByText(new RegExp(item.name))).toBeAttached();
  }
});
```

**Better approach:** Test API contract separately and UI rendering separately. A UI test that creates and parses an API response for every item duplicates API coverage and can hide responsibility boundaries.

---

## Scenario 5: Mock a failed backend

**Question:** Test the UI when the inventory API returns 500.

```typescript
import { test, expect } from '@playwright/test';

test('inventory handles backend failure', async ({ page, baseURL }) => {
  await page.route('**/api/items', async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Inventory unavailable' }),
    });
  });

  await page.goto(`${baseURL}/secure`);

  await expect(page.getByText(/unavailable|try again/i)).toBeVisible();
});
```

**Important:** Mocking proves UI behavior under controlled failure. It does not prove that a real 500 is generated by the backend or that frontend/backend contracts match.

---

## Scenario 6: Storage state authentication

**Question:** Skip login for each unrelated test and reuse authenticated state.

**Setup project or hook:**

```typescript
import { test as setup, expect } from '@playwright/test';

setup('create authenticated state', async ({ page }) => {
  await page.goto('http://127.0.0.1:4173/login');
  await page.getByLabel('Username').fill('tomsmith');
  await page.getByLabel('Password').fill('SuperSecretPassword!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/secure$/);

  await page.context().storageState({ path: 'test-results/auth.json' });
});
```

**Config:**

```typescript
use: {
  storageState: 'test-results/auth.json',
}
```

**Security:** Add `test-results/auth.json` to `.gitignore`. Never commit cookies or bearer tokens.

---

## Scenario 7: Parallel test isolation

**Question:** Run 20 tests with unique generated users.

```typescript
import { test, expect } from '@playwright/test';
import { faker } from '@faker-js/faker';

test.describe.configure({ mode: 'parallel' });

test('customer journey', async ({ api, baseURL }) => {
  const customer = {
    username: `customer_${faker.string.alpha(8)}`,
    email: faker.internet.email(),
  };

  const response = await api.post('/api/customers', customer);
  expect(response.status()).toBe(201);
});
```

**Detailed answer:** Isolation requires unique values, independent browser contexts, API setup/cleanup, and no shared mutable files or fixed database rows.

---

## Scenario 8: Mobile and viewport testing

**Question:** Add a mobile emulation test.

```typescript
import { test, devices, expect } from '@playwright/test';

test.use({ ...devices['iPhone 13'] });

test('login works on mobile viewport', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  await page.getByLabel('Username').fill('tomsmith');
  await page.getByLabel('Password').fill('SuperSecretPassword!');
  await page.getByRole('button', { name: 'Sign in' }).tap();

  await expect(page).toHaveURL(/\/secure$/);
});
```

**Follow-up:** Does Playwright mobile emulation prove real device behavior?

**Answer:** It verifies responsive layout and touch events under a browser profile. Real devices are still needed for Safari/WebKit differences, sensors, OS keyboards, memory, throttling, and network behavior.

---

## Scenario 9: Accessibility

**Question:** Add accessibility validation to login and secure pages.

```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('login page has no detectable axe violations', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);

  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations).toEqual([]);
});
```

**Detailed answer:** Automated accessibility checks catch many structural issues but cannot prove full WCAG conformance. Include keyboard, screen reader, focus, zoom, contrast, and manual testing.

---

## Scenario 10: Flaky test debugging

**Question:** A test passed locally but failed once in CI. How do you debug it?

**Answer:**

1. Inspect trace, video, screenshot, network, and application logs.
2. Compare Playwright/browser versions, environment URL, locale, and resource limits.
3. Find fixed waits or global state.
4. Re-run only the test with workers and retries disabled.
5. Replace timing assumptions with web-first assertions.
6. Create unique test data and API setup.
7. Compare CI versus local browser/OS rendering.
8. Track retry count and classify the failure.

**Code for reproducible retries:**

```typescript
test('diagnostic rerun', async ({ page }) => {
  test
    .info()
    .annotations.push({ type: 'issue', description: 'Investigate timeout across CI workers' });
  await page.goto('http://127.0.0.1:4173/login');
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
});
```
