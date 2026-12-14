# UI Beginner Scenario Questions

## Scenario 1: Verify page title and controls

**Question:** Write a test that opens the login page and verifies the title, heading, username, password, and sign-in button.

**Detailed answer:**

- Use a browser page fixture for an isolated browser context.
- Navigate using the configured `baseURL`.
- Assert with role and label locators because they describe the user's experience and accessibility semantics.
- Keep navigation and assertions after page load synchronized through Playwright web-first assertions.

```typescript
import { test, expect } from '@playwright/test';

test('login page exposes required controls', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);

  await expect(page).toHaveTitle('Automation Practice');
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  await expect(page.getByLabel('Username')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeEnabled();
});
```

**Why this passes:** `baseURL` comes from configuration. Role and label locators may remain valid when styling or element implementation changes.

**Interview follow-up:** What is the difference between a CSS locator and a role locator?

**Answer:** CSS identifies implementation details. Role locators identify semantic behavior and are generally better for user-facing controls. CSS is appropriate for presentational elements or stable test hooks.

---

## Scenario 2: Valid login

**Question:** Automate successful login using `tomsmith` and `SuperSecretPassword!`.

**Detailed answer:**

- Navigate to login.
- Fill the username and password.
- Submit the form.
- Assert URL or heading before asserting secondary text.
- Do not add a sleep.

```typescript
import { test, expect } from '@playwright/test';

test('valid login reaches secure area', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);
  await page.getByLabel('Username').fill('tomsmith');
  await page.getByLabel('Password').fill('SuperSecretPassword!');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(`${baseURL}/secure`);
  await expect(page.getByRole('heading', { name: 'Secure Area' })).toBeVisible();
  await expect(page.getByText('Welcome, tomsmith!')).toBeVisible();
});
```

**Follow-up:** Would you use this UI login in every test?

**Answer:** No. UI login protects the real login journey. Other tests should prefer API setup or storage state to reduce setup cost. Use UI login sparingly when testing login itself or a complete end-to-end flow.

---

## Scenario 3: Invalid login

**Question:** Verify the invalid-login error and ensure protected content is not shown.

```typescript
import { test, expect } from '@playwright/test';

test('invalid login stays on login page', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);
  await page.getByLabel('Username').fill('wrong-user');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(`${baseURL}/login`);
  await expect(page.getByRole('alert')).toHaveText('Invalid credentials');
  await expect(page.getByRole('heading', { name: 'Secure Area' })).toBeHidden();
});
```

**Interview point:** Security tests should verify behavior, not only appearance. Check HTTP redirects, messages, cookies/tokens, data exposure, and role restrictions.

---

## Scenario 4: Checkbox and dropdown

**Question:** A public HTML page contains a checkbox and a native dropdown. Write a test that selects values and verifies state.

```typescript
import { test, expect } from '@playwright/test';

test('native form controls expose state', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/checkboxes');

  const checkboxes = page.getByRole('checkbox');
  await checkboxes.nth(0).check();
  await expect(checkboxes.nth(0)).toBeChecked();

  await page.goto('https://the-internet.herokuapp.com/dropdown');
  await page.getByLabel('Dropdown').selectOption('2');
  await expect(page.getByLabel('Dropdown')).toHaveValue('2');
});
```

**Detailed answer:**

- `check()` does not toggle if already checked.
- `uncheck()` is safer for ensuring unchecked state.
- `selectOption()` is for native `select` elements.
- Custom dropdowns should use their visible role/options rather than internal DOM structure.

---

## Scenario 5: Alert or dialog handling

**Question:** Click a button that opens a JavaScript dialog and accept it.

```typescript
import { test, expect } from '@playwright/test';

test('JavaScript alert can be accepted', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/javascript_alerts');

  page.once('dialog', async (dialog) => {
    expect(dialog.type()).toBe('alert');
    await dialog.accept();
  });

  await page.getByRole('button', { name: 'Click for JS Alert' }).click();
  await expect(page.getByText('You successfully clicked an alert')).toBeVisible();
});
```

**Important:** Register the dialog handler before clicking. A handler registered after the click may miss the event.

---

## Scenario 6: Frame handling

**Question:** Enter text inside an iframe.

```typescript
import { test, expect } from '@playwright/test';

test('frame editor accepts text', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/iframe');

  const frame = page.frameLocator('#mce_0_ifr');
  const editor = frame.locator('#tinymce');

  await editor.fill('Interview automation example');
  await expect(editor).toContainText('Interview automation example');
});
```

**Detailed answer:** Never switch to a frame once in Playwright as in older tools. Use `frameLocator` or scope locators through it.

---

## Scenario 7: Upload and download

**Question:** Upload a file and validate that a download occurs.

```typescript
import { test, expect } from '@playwright/test';
import path from 'node:path';

test('file upload and download work', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/upload');

  await page.locator('#file-upload').setInputFiles(path.resolve('test-data/example.txt'));
  await page.locator('#file-submit').click();
  await expect(page.getByRole('heading', { name: 'File Uploaded!' })).toBeVisible();

  await page.goto('https://the-internet.herokuapp.com/download');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link').first().click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBeTruthy();
});
```

**Production note:** Do not trust a filename alone. Validate status, MIME type, size, checksum, and cleanup for generated files.

---

## Scenario 8: Dynamic elements

**Question:** Handle an element that appears after an asynchronous wait.

```typescript
import { test, expect } from '@playwright/test';

test('dynamic element appears through retrying assertion', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/dynamic_loading/1');
  await page.getByRole('button', { name: 'Start' }).click();

  await expect(page.getByRole('heading', { name: 'Hello World!' })).toBeVisible();
});
```

**Detailed answer:** `expect` retries. A fixed `waitForTimeout(5000)` is slower and may fail under load. If a request does not update UI state, listen for a response or wait for a known application state.

---

## Scenario 9: Handling slow or missing elements

**Question:** Explain timeout strategy for an application under slow network conditions.

**Answer:**

- Fix root synchronization rather than globally increasing every timeout.
- Use web-first assertions and application-visible state.
- Set action/navigation timeouts by risk.
- Separate test timeout from assertion timeout.
- Use trace, network, and server timing to identify root cause.
- Retrys belong in CI only after establishing that a failure is infrastructure-sensitive.

```typescript
await expect(page.getByText('Dashboard loaded')).toBeVisible({ timeout: 15_000 });
```

---

## Scenario 10: Logout

**Question:** Verify logout removes access to the secure area.

```typescript
import { test, expect } from '@playwright/test';

test('logout prevents access to secure area', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);
  await page.getByLabel('Username').fill('tomsmith');
  await page.getByLabel('Password').fill('SuperSecretPassword!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Log out' }).click();

  await expect(page).toHaveURL(`${baseURL}/logout`);
  await expect(page.getByRole('heading', { name: 'Logged out' })).toBeVisible();

  await page.goto(`${baseURL}/secure`);
  await expect(page).toHaveURL(`${baseURL}/login`);
});
```

**Follow-up:** What else should be checked in production?

**Answer:** Back navigation, browser cookies, refresh tokens, API authorization, session revocation, cache behavior, concurrent tabs, and device/session management.
