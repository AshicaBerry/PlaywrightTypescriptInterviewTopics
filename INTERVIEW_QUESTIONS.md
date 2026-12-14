# Playwright TypeScript Interview Preparation Guide

This guide progresses from installation to senior automation architecture. Use it while reading the framework, running tests, and explaining code aloud.

## Study method

For every answer:

1. Give a short definition.
2. Explain how this repository implements it.
3. Give a real example.
4. Explain one trade-off or failure scenario.
5. State how you would improve it for production.

## 1. Installation and setup

### 1.1 How do you install Node.js, TypeScript, and Playwright step by step?

Node.js is required before either TypeScript or Playwright. It includes npm.

#### Step 1: Install Node.js

Install the current LTS version of Node.js from `https://nodejs.org/`. Keep npm enabled during installation.

Verify the installation:

```powershell
node --version
npm --version
```

Example output:

```text
v22.x.x
10.x.x
```

If Node.js is not recognized, reopen the terminal after installation and confirm that its installation directory is on `PATH`.

#### Step 2: Create or enter the project

```powershell
mkdir PlaywrightTypescriptInterview
cd PlaywrightTypescriptInterview
npm init -y
```

For this existing repository, enter the project instead:

```powershell
cd c:\Users\Ashica\Documents\GitHub\PlaywrightTypescriptInterview
```

#### Step 3: Install TypeScript locally

Install TypeScript as a development dependency:

```powershell
npm install --save-dev typescript
```

Verify the local TypeScript compiler:

```powershell
npx tsc --version
```

Create a basic TypeScript configuration:

```powershell
npx tsc --init
```

For a Playwright project, configure strict TypeScript and Node types in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "types": ["node"],
    "skipLibCheck": true
  },
  "include": ["**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

Install Node.js type declarations:

```powershell
npm install --save-dev @types/node
```

#### Step 4: Install Playwright Test

Install the Playwright test runner and local dependencies:

```powershell
npm install --save-dev @playwright/test
```

Do not confuse `@playwright/test` with a global Playwright installation. A local installation ensures the project and CI use the same Playwright version.

#### Step 5: Install browser binaries

```powershell
npx playwright install
```

This normally downloads Chromium, Firefox, and WebKit. For Chromium only:

```powershell
npx playwright install chromium
```

On a Linux CI server, browser system dependencies may also be required:

```powershell
npx playwright install --with-deps chromium
```

#### Step 6: Create the configuration and first test

The interactive TypeScript scaffold is:

```powershell
npm init playwright@latest
```

Choose TypeScript, a `tests` directory, and browser installation. For an existing project, create `tests/example.spec.ts` manually:

```typescript
import { test, expect } from '@playwright/test';

test('TypeScript Playwright setup works', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  await expect(page).toHaveTitle(/Playwright/);
});
```

Run it:

```powershell
npx playwright test tests/example.spec.ts --project=chromium
```

Open the report:

```powershell
npx playwright show-report
```

#### Step 7: Verify all framework tools

```powershell
npx tsc --version
npx playwright --version
npm run typecheck
npm run test:chromium
npm run ci
```

### 1.2 How do you install Playwright in a new TypeScript project?

The shortest manual installation sequence is:

```powershell
npm init -y
npm install --save-dev typescript @types/node @playwright/test
npx tsc --init
npx playwright install
```

Or use the official interactive scaffold:

```powershell
npm init playwright@latest
```

Choose TypeScript and a test directory when prompted. A typical setup also can be installed manually:

```powershell
npm install --save-dev @playwright/test typescript
npx playwright install
```

### 1.3 How do you configure this existing repository?

```powershell
cd c:\Users\Ashica\Documents\GitHub\PlaywrightTypescriptInterview
npm install
npx playwright install chromium
npm run ci
```

Install all browsers for cross-browser verification:

```powershell
npx playwright install
```

### 1.4 What is Playwright Test?

It is Playwright's test runner. It provides test discovery, fixtures, parallel execution, assertions, browser management, retries, projects, tracing, screenshots, and reporting.

### 1.5 What does `npx` mean?

`npx` executes a package from the current project or downloads and runs it temporarily when unavailable.

Prefer project scripts and locally installed versions over global Playwright installations.

### 1.6 What is `playwright.config.ts`?

It contains test discovery, browser projects, retries, workers, timeouts, base URL, tracing, screenshots, video, web server startup, reporting, and global setup.

This repository uses:

- A local demo web server
- Chromium, Firefox, and WebKit projects
- HTML and Allure reports
- Trace/screenshot/video artifacts
- Global API health verification
- Environment-based base URL resolution

### 1.7 What is a web server configuration?

The `webServer` option starts an application before tests and waits until its URL responds:

```typescript
webServer: {
  command: 'node demo-server.mjs',
  url: 'http://127.0.0.1:4173',
  reuseExistingServer: true,
  timeout: 30_000,
}
```

Start the server manually for demonstrations:

```powershell
npm run demo
```

### 1.8 How do you run tests?

```powershell
npx playwright test
npx playwright test tests/example.spec.ts
npx playwright test --project=chromium
npx playwright test --grep @smoke
npx playwright test --headed
npx playwright test --debug
npx playwright test --ui
npx playwright test --last-failed
```

## 2. Core Playwright concepts

### 2.1 What is a test fixture?

A fixture is a reusable resource supplied to tests. Playwright creates and tears down fixtures through dependency injection.

Example fixtures in this repository:

- `page`
- `loginPage`
- `secureAreaPage`
- `action`
- `check`
- `api`
- `login`

### 2.2 What is the built-in `page` fixture?

It is an isolated browser page and context for a test. Playwright generally creates a fresh context to prevent cookies, storage, and login state leaking between tests.

### 2.3 What is a browser context?

It is an isolated browser session with cookies, storage, permissions, locale, and network state. A browser context should normally represent one test session or user.

### 2.4 What is a locator?

A locator represents an element query that can be resolved repeatedly. It does not require the element to exist immediately.

Prefer:

```typescript
page.getByRole('button', { name: 'Sign in' });
page.getByLabel('Username');
page.getByRole('heading', { name: 'Login' });
```

Avoid:

```typescript
page.locator('.btn-primary');
page.locator('#customer-address > div:nth-child(3) input');
```

Use CSS/XPath only when semantic locators are genuinely unavailable.

### 2.5 How does Playwright wait for elements?

Locators perform actionability checks before actions. Playwright automatically waits for elements to attach, receive events, become visible, become stable, and receive pointer access, depending on the action.

Use web-first assertions:

```typescript
await expect(locator).toBeVisible();
await expect(locator).toContainText('Welcome');
await expect(locator).toBeEnabled();
await expect(page).toHaveURL(/\/secure$/);
```

Do not use arbitrary `page.waitForTimeout()` calls for synchronization.

### 2.6 What is the difference between locator and assertion?

A locator finds elements:

```typescript
const button = page.getByRole('button', { name: 'Sign in' });
```

An assertion evaluates a condition:

```typescript
await expect(button).toBeVisible();
```

### 2.7 What is auto-waiting?

Playwright continuously retries an action/assertion until it succeeds or times out. It reduces the need for manual waits.

It does not make bad test design reliable: test data, application state, network boundaries, and isolation still matter.

### 2.8 What is strict mode?

Playwright throws when a locator resolves to more than one element for an operation that requires one match.

This repository encountered this when `getByLabel('Inventory')` matched both a region and search input. The fix was to locate the region specifically:

```typescript
page.getByRole('region', { name: 'Inventory' });
```

### 2.9 How do you select an element by role?

```typescript
page.getByRole('button', { name: 'Sign in' });
page.getByRole('link', { name: 'Log out' });
page.getByRole('heading', { name: 'Secure Area' });
page.getByRole('textbox', { name: 'Username' });
```

Role locators improve accessibility and resist styling changes.

### 2.10 How do you handle text values with special characters?

Prefer role/name locators or exact matching:

```typescript
await page.getByRole('button', { name: 'Submit', exact: true }).click();
```

Use regular expressions when text intentionally varies:

```typescript
await expect(page).toHaveTitle(/Automation/);
```

## 3. First test walkthrough

### 3.1 Write a basic test

```typescript
import { test, expect } from '@playwright/test';

test('login page is visible', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/login`);

  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  await expect(page.getByLabel('Username')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
});
```

### 3.2 Where does the test runner find tests?

The default discovery pattern includes `.spec.ts` and `.test.ts` files under the configured `testDir`. This repository uses `tests/`.

### 3.3 What is `test.describe()`?

It groups related tests:

```typescript
test.describe('Login suite', () => {
  test('valid login', async ({ page }) => {});
  test('invalid login', async ({ page }) => {});
});
```

### 3.4 What are test tags?

Tags categorize tests:

```typescript
test('valid login', { tag: '@smoke' }, async ({ login }) => {});
```

Run a tag:

```powershell
npx playwright test --grep @smoke
```

Use tags for smoke, regression, integration, accessibility, and environment-specific suites.

## 4. Page Object Model

### 4.1 What is a Page Object Model?

A Page Object encapsulates a page's locators and business operations.

This repository has:

- `src/pages/LoginPage.ts`
- `src/pages/SecureAreaPage.ts`

### 4.2 What belongs in a Page Object?

- Locators
- Page navigation
- Reusable page workflows
- Element-level wait behavior specific to the page

A valid login workflow can include entering credentials and submitting the form.

### 4.3 What does not belong in a Page Object?

- Assertions about unrelated business requirements
- Browser-wide test orchestration
- API setup and cleanup
- Test reporting strategy
- Test data lifecycle

This repository keeps core assertions in tests, while the Page Object exposes reusable page behavior and a few page-specific expectations.

### 4.4 What is a reusable page workflow?

```typescript
export class LoginPage {
  async login(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}
```

### 4.5 How should locators be exposed?

Prefer readonly locators for clarity:

```typescript
readonly username: Locator;
readonly password: Locator;
```

### 4.6 What is a component object?

A component object represents a reusable page section, such as a navigation bar, modal, table, or search panel.

The pattern improves maintainability when the component appears across multiple pages.

### 4.7 Page Object versus Page Function Library

Page Objects are suitable for stable application flows. Helper functions are suitable for small reusable operations.

Avoid creating a Page Object for every form field or a helper for every locator.

## 5. Custom fixtures and dependency injection

### 5.1 How are custom fixtures used here?

`src/support/fixture.ts` extends Playwright's base test:

```typescript
export const test = base.extend<FrameworkFixtures>({
  action: async ({ page }, use) => {
    await use(new Action(page));
  },
});
```

### 5.2 How does fixture setup work?

Before `use(...)`, fixture code performs setup. After `use(...)`, it performs teardown:

```typescript
authToken: async ({ request }, use) => {
  const token = await createToken(request);
  await use(token);
  await revokeToken(token);
},
```

### 5.3 What is fixture dependency?

A fixture can depend on another fixture:

```typescript
login: async ({ loginPage, baseURL }, use) => {
  await use(async (username, password) => {
    await loginPage.open(baseURL ?? 'http://127.0.0.1:4173');
    await loginPage.login(username, password);
  });
};
```

### 5.4 Why use fixtures?

- Encapsulates setup and cleanup
- Enables dependency injection
- Avoids constructor repetition
- Gives tests one clear resource list
- Supports isolated test data

### 5.5 Built-in fixture versus custom fixture

Built-in fixtures include `page`, `context`, `browser`, `request`, and `baseURL`. Custom fixtures create domain resources such as login helpers and Page Objects.

## 6. Playwright actions and assertions

### 6.1 Which actions are used for text input?

```typescript
await page.getByLabel('Username').fill('tomsmith');
await page.getByLabel('Password').pressSequentially('Password123', { delay: 25 });
```

Use `fill()` for normal input replacement. Use `pressSequentially()` only when keystroke behavior or type handlers are being tested.

### 6.2 How do you click and select values?

```typescript
await page.getByRole('button', { name: 'Submit' }).click();
await page.getByLabel('Country').selectOption('India');
await page.getByLabel('Agree').check();
```

### 6.3 How do you handle dropdowns?

For native select elements, use `selectOption()`. For custom dropdown components, inspect the DOM and interact with user-visible options using role locators.

### 6.4 How do you handle alerts or dialogs?

```typescript
page.once('dialog', async (dialog) => {
  await dialog.accept();
});
await page.getByRole('button', { name: 'Delete' }).click();
```

Register the handler before triggering the dialog.

### 6.5 How do you handle tabs and popups?

```typescript
const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Open help' }).click();
const popup = await popupPromise;
await popup.waitForLoadState('domcontentloaded');
```

### 6.6 How do you handle frames?

Prefer locators scoped through `frameLocator`:

```typescript
const frame = page.frameLocator('#payment-frame');
await frame.getByLabel('Card number').fill('4242424242424242');
```

### 6.7 How do you handle shadow DOM?

Playwright locators often pierce open shadow DOM. Prefer accessible role, label, and text locators. Closed shadow DOM is not browser-inspectable through normal automation APIs.

### 6.8 How do you upload files?

```typescript
await page.getByLabel('Choose file').setInputFiles('test-data/invoice.pdf');
```

For multiple files, pass an array of paths.

### 6.9 How do you download files?

```typescript
const downloadPromise = page.waitForEvent('download');
await page.getByRole('link', { name: 'Download' }).click();
const download = await downloadPromise;
await download.saveAs('test-results/download.pdf');
```

### 6.10 How do you hover or drag?

```typescript
await page.getByText('Menu').hover();
await page.getByText('Item').dragTo(page.getByText('Target'));
```

Prefer role/text locators and app state assertions rather than pixel coordinates.

### 6.11 How do you take screenshots?

```typescript
await page.screenshot({ path: 'test-results/example.png', fullPage: true });
```

This framework configures screenshots on failure automatically.

### 6.12 What assertions are common?

```typescript
await expect(page).toHaveTitle('Automation Practice');
await expect(page).toHaveURL(/\/secure$/);
await expect(locator).toBeVisible();
await expect(locator).toBeHidden();
await expect(locator).toHaveText('Exact text');
await expect(locator).toContainText('partial');
await expect(locator).toHaveValue('value');
await expect(locator).toHaveCount(3);
await expect(locator).toBeEnabled();
await expect(locator).toBeChecked();
```

## 7. Network and API testing

### 7.1 Does Playwright test APIs?

Yes. The `request` fixture sends HTTP requests without a browser page.

This repository also exposes a typed `ApiClient` in `src/support/apiFixture.ts`.

### 7.2 How do you write a GET request?

```typescript
const response = await request.get(`${baseURL}/api/items`);
expect(response.ok()).toBe(true);
const items = await response.json();
```

### 7.3 How do you write a POST request?

```typescript
const response = await request.post(`${baseURL}/api/login`, {
  data: {
    username: 'tomsmith',
    password: 'SuperSecretPassword!',
  },
});
```

### 7.4 How do you validate API status and payload?

```typescript
expect(response.status()).toBe(200);
expect(await response.json()).toMatchObject({ authenticated: true });
```

For stable production tests, validate schema and meaningful fields rather than exact entire payloads.

### 7.5 How do you mock an API response?

```typescript
await page.route('**/api/items', async (route) => {
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([{ id: 1, name: 'Laptop' }]),
  });
});
```

Use mocking for isolation or third-party dependency testing. Do not use it to hide missing real integration coverage.

### 7.6 How do you intercept and inspect network traffic?

```typescript
page.on('request', (request) => console.log(request.url()));
page.on('response', (response) => {
  if (response.url().includes('/api/')) console.log(response.status());
});
```

Capture failures and timing information through traces when real diagnostics are needed.

### 7.7 How do you wait for an API response?

```typescript
const responsePromise = page.waitForResponse(
  (response) => response.url().includes('/api/items') && response.request().method() === 'GET',
);
await page.getByRole('button', { name: 'Refresh' }).click();
const response = await responsePromise;
```

A state-based UI assertion is usually preferable to manual timing.

### 7.8 How do you authenticate API tests?

Options include:

- Bearer token
- Cookie authentication
- API key
- OAuth2 client credentials
- Login endpoint and storage state
- Private certificate/mTLS

Tokens and secrets must come from environment variables or secret managers.

### 7.9 How do you test a 401 response?

Validate status, error code, response body, and absence of protected information:

```typescript
expect(response.status()).toBe(401);
expect(await response.json()).toMatchObject({ authenticated: false });
```

### 7.10 How do you test API contracts?

Use a schema library such as Zod or a contract framework:

```typescript
const itemSchema = z.object({
  id: z.number(),
  name: z.string(),
  availability: z.enum(['in-stock', 'backordered']),
});
```

Parse and validate returned JSON. Contract tests detect field and type changes earlier than UI tests.

## 8. Authentication and browser state

### 8.1 How do you test login?

Use UI login for login journey coverage. For unrelated tests, reuse authenticated storage state or API login to reduce setup cost.

### 8.2 What is `storageState`?

It captures browser cookies, origins, and local/session storage. It can be saved after login and reused:

```typescript
await context.storageState({ path: 'test-results/auth.json' });
```

Do not commit sensitive authentication state.

### 8.3 How do you use project-specific authenticated state?

Create a setup project or fixture that logs in once, then define projects using the saved state. Ensure saved credentials and sessions are environment-specific.

### 8.4 How do you test logout?

Validate both application navigation and actual session termination:

- User sees logged-out page
- Protected route redirects or denies access
- Authentication cookie/token is removed or invalidated

### 8.5 How do you test roles and permissions?

Create separate users or identities for role classes. Test both allowed and denied operations. API authorization failures are usually faster and more precise than UI-only checks.

## 9. Test isolation and parallel execution

### 9.1 What is test isolation?

A test should not depend on another test creating browser state or application data.

### 9.2 How does Playwright support parallel testing?

Set:

```typescript
fullyParallel: true;
workers: 4;
```

Tests can run across workers and browser projects. CI can also run browser jobs independently.

### 9.3 How do you isolate test data in parallel runs?

- Use unique IDs
- Generate unique usernames and emails
- Create data through APIs
- Clean data after tests
- Never share fixed counters or mutable global variables

This repository's data builder uses Faker:

```typescript
buildCustomer();
```

### 9.4 What should be in `beforeEach` and `afterEach`?

`beforeEach`: minimal test setup.

`afterEach`: cleanup, logout, or failure diagnostics. Do not clean a shared production environment with brittle assumptions.

### 9.5 How do you retry tests?

```typescript
retries: process.env.CI ? 2 : 0;
```

Retries should be limited to CI and used carefully. Production quality gates may quarantine repeated failures rather than hide them.

### 9.6 How do you diagnose a flaky test?

1. Inspect the trace and video.
2. Identify timing, state, network, or shared data.
3. Reproduce repeatedly and across workers.
4. Replace sleep-based logic with web-first waits.
5. Add state-based assertions and API setup.
6. Run the test before rerunning the whole suite.

### 9.7 Why are arbitrary sleeps bad?

They increase suite duration and create probabilistic waiting. Waiting a fixed time does not prove a condition has changed.

Use assertions or events instead.

## 10. Test data and environment management

### 10.1 How do you manage test data?

Use test data builders for predictable required fields and unique values:

```typescript
buildCustomer({ username: 'existing-user' });
```

Generate only data that is not semantically fixed.

### 10.2 Why use Faker?

It generates realistic unique values. It also makes tests less dependent on manually reused records.

For reproducible failures, seed Faker or retain generated values in trace attachments.

### 10.3 How does this repository validate environment configuration?

Zod validates `TEST_ENV`, `BASE_URL`, `DEMO_PORT`, and CI values in `src/support/config.ts`.

### 10.4 How do you switch environments?

```powershell
$env:TEST_ENV='staging'
$env:BASE_URL='https://staging.example.com'
npm run test:chromium
```

PowerShell syntax:

```powershell
Remove-Item Env:BASE_URL
```

Never put real passwords or private keys in `.env.example`.

### 10.5 What is environment separation?

Each environment has its own URL, data, credentials, feature flags, dependencies, and cleanup policy.

Tests must never accidentally write to production.

## 11. Debugging and reports

### 11.1 How do you debug a test?

```powershell
npx playwright test --debug
npx playwright test --ui
npx playwright show-trace test-results\trace.zip
npm run report
```

Use Playwright Inspector, Trace Viewer, browser DevTools, console, network events, and application logs.

### 11.2 What is trace mode?

A trace captures actions, snapshots, network requests, console logs, screenshots, and source references.

This framework uses:

```typescript
trace: 'retain-on-failure';
```

### 11.3 What is a screenshot strategy?

Capture screenshots only on failure, or on-demand for visual or evidence tests. Store artifacts outside source control.

### 11.4 What is video recording strategy?

Keep videos on failure to balance evidence and storage cost.

### 11.5 HTML versus Allure reports

HTML is local and simple. Allure supports structured environments, history, categories, links, attachments, and CI dashboards.

This repository has both:

```powershell
npm run report
npm run allure:report
```

### 11.6 How do you rerun failures?

```powershell
npx playwright test --last-failed
```

### 11.7 How do you inspect an accessibility failure?

Use Axe violation nodes, WCAG tags, impact, and remediation guidance. Reproduce with keyboard navigation and a screen reader; automated axe checks do not prove complete accessibility.

## 12. Accessibility testing

### 12.1 What does Axe test?

It checks structural and rule-based accessibility issues such as labels, contrast, duplicate IDs, and ARIA misuse.

### 12.2 How is accessibility tested here?

```typescript
const results = await new AxeBuilder({ page }).analyze();
expect(results.violations).toEqual([]);
```

### 12.3 What accessibility checks require humans?

- Keyboard-only journeys
- Logical focus order
- Screen-reader announcements
- Complex drag/drop interactions
- Dynamic status messages
- Zoom and reflow behavior
- Color contrast under real visual conditions
- Touch and mobile gestures

## 13. Visual testing

### 13.1 What is visual testing?

It compares an image or screenshot against an approved baseline.

### 13.2 How does this repository compare images?

`src/utils/compareImages.ts` uses PNG parsing and pixel matching.

### 13.3 When should visual testing be used?

Use it for:

- Stable branding components
- Design-system layouts
- Critical responsive pages
- Localized snapshots where visual output is the requirement

Avoid it for highly dynamic pages with changing timestamps, advertisements, or personalized data.

### 13.4 How do you reduce visual-test flakiness?

- Disable animations
- Set viewport consistently
- Wait for fonts and images
- Mock dynamic content
- Define normalized threshold values
- Organize baselines by browser and viewport
- Review baselines through controlled pull requests

## 14. CI/CD

### 14.1 What CI stages would you recommend?

1. Install dependencies
2. Typecheck
3. Format and lint
4. Run smoke/API tests
5. Run browser matrix
6. Publish reports and artifacts
7. Block merge on required quality gates

### 14.2 How does this repository run in CI?

GitHub Actions installs Chromium/Firefox/WebKit, runs a quality job, and runs browser projects in a matrix.

### 14.3 What is the difference between merge and nightly pipelines?

Merge pipelines optimize for fast feedback. Nightly pipelines run broader coverage, longer browser suites, visual tests, and resilience scenarios.

### 14.4 How do you handle CI-only retries?

Use `retries` or pipeline retry configuration when infrastructure can be transient. Track retry count and failure type separately. Do not let retries become a permanent replacement for fixing tests.

### 14.5 How do you publish artifacts?

Upload traces, screenshots, videos, HTML reports, Allure results, logs, and test result directories. Limit retention and never upload secrets.

### 14.6 How do you run this project in Docker?

```powershell
docker compose up --build
```

The Docker image provides the Playwright browsers and Node environment. The demo server must be reachable from the container.

## 15. Docker

### 15.1 What is Docker used for in testing?

It creates consistent browser and system dependencies across developer machines and CI runners.

### 15.2 What is the purpose of the Dockerfile?

It starts from Microsoft's Playwright image, copies dependencies and source, and executes the CI command.

### 15.3 Docker versus virtual machine

Containers share the host kernel and start faster. Virtual machines provide stronger isolation but use more resources.

### 15.4 How should containerized tests be isolated?

Use separate browser containers or workers, unique test data, separate network namespaces where relevant, and mounted artifact directories.

## 16. TypeScript interview questions

### 16.1 What is an interface?

An interface describes an object shape:

```typescript
interface Customer {
  id: string;
  username: string;
  email: string;
}
```

### 16.2 What is a type alias?

It creates a name for a type:

```typescript
type LoginFunction = (username: string, password: string) => Promise<void>;
```

Use interfaces for extendable object contracts and type aliases for unions, function signatures, and composed types.

### 16.3 What is `unknown` versus `any`?

`unknown` requires validation before use. `any` disables type checking.

```typescript
const value: unknown = await response.json();
```

Prefer Zod or explicit type narrowing before consuming unknown data.

### 16.4 What are union types?

```typescript
type Environment = 'local' | 'dev' | 'staging' | 'prod';
```

### 16.5 What are generics?

```typescript
class InMemoryDatabase<T extends { id: string }> {
  findById(id: string): Promise<T | undefined> {
    return Promise.resolve(undefined);
  }
}
```

Generics preserve relationships between input and output types.

### 16.6 What is async/await?

It expresses promise-based asynchronous operations sequentially:

```typescript
async function login(): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Username').fill('tomsmith');
}
```

Every Playwright action and assertion should be awaited.

### 16.7 What is `Promise<void>`?

It describes an asynchronous function that completes without a return value.

### 16.8 What is `readonly`?

It prevents reassignment of a property:

```typescript
readonly page: Page;
```

### 16.9 What is strict TypeScript mode?

It enables stronger type safety such as strict null checks and type-checked function parameters.

This repository uses strict compiler settings in `tsconfig.json`.

### 16.10 What is exact optional property handling?

It prevents assigning `undefined` to an optional property unless the property explicitly permits it.

### 16.11 What is `noUncheckedIndexedAccess`?

It adds `undefined` to indexed array/object access:

```typescript
const first = items[0];
```

You may need a guard before reading `first`.

### 16.12 What is an enum versus a union?

Unions are usually preferred for string constants in TypeScript automation code:

```typescript
type BrowserName = 'chromium' | 'firefox' | 'webkit';
```

### 16.13 How do you import modules in this repository?

TypeScript uses NodeNext module resolution and Playwright project files use explicit `.js` suffixes in TypeScript imports:

```typescript
import { LoginPage } from '../pages/LoginPage.js';
```

The suffix is used for Node ESM runtime resolution.

## 17. JavaScript runtime concepts

### 17.1 What is the event loop?

JavaScript schedules asynchronous callbacks and microtasks while Playwright operations await browser and network events.

### 17.2 Why does `await` matter?

Without `await`, Playwright operations continue asynchronously and tests may assert before actions finish.

### 17.3 What is structured cloning?

It creates an independent copy of supported JavaScript values. The in-memory database utility uses `structuredClone()` to reduce aliasing.

### 17.4 What is Node ESM?

ESM uses `import` and `export`, configured by `"type": "module"` in this repository.

### 17.5 What is process environment data?

`process.env` reads environment variables from the operating system or CI system.

## 18. Framework architecture questions

### 18.1 What is the test pyramid?

- Unit tests: fast, many
- API/contract/integration tests: moderate cost
- UI tests: fewer, critical journeys

Playwright UI tests should protect user-visible behavior and cross-layer journeys. API tests should validate contracts and business behavior faster.

### 18.2 Why not test everything through UI?

UI journeys are slower, more brittle, and produce less precise failures. API tests are better for business rules and validation. UI tests should verify that the system presents those behaviors correctly.

### 18.3 How would this framework scale?

- Split suites by risk and runtime
- Tag and separate smoke, regression, and nightly tests
- Add isolated API setup
- Introduce reusable domain fixtures
- Use matrix workers and sharding
- Export metrics and failure categories
- Use a controlled test environment

### 18.4 How would you reduce 500-test suite runtime?

- Remove duplicated UI setup
- Test through API for setup
- Parallelize independently
- Use sharding
- Separate smoke and nightly suites
- Cache dependencies
- Remove arbitrary waits
- Quarantine only proven environmental failures
- Prioritize critical journeys

### 18.5 What is sharding?

Sharding distributes test files across machines:

```powershell
npx playwright test --shard=1/4
npx playwright test --shard=2/4
```

### 18.6 How would you onboard a team?

- Architecture and style guide
- Contributing commands
- Page Object standards
- Data and cleanup conventions
- Locator standards
- CI requirements
- Code review checklist
- Failure and flake process
- Documentation examples

### 18.7 How would you govern a framework as a shared service?

Define ownership, semver or package boundaries, migration support, release notes, lint rules, dependency updates, security scanning, support windows, and test quality metrics.

### 18.8 What metrics are useful?

- Pass/fail rate
- Runtime by suite
- Flake rate
- Retry usage
- Test age
- Defect detection
- Time to diagnose failure
- Browser/environment failure split
- Coverage by risk area

Do not optimize only for pass percentage.

## 19. Security and certificates

### 19.1 How do you manage secrets?

Use CI secret variables or secret managers. Never commit passwords, private keys, client certificates, or generated authentication state.

### 19.2 How do you manage mTLS certificates?

Supply certificates as runtime-mounted files and environment paths. Verify certificate validity and clean them after test execution.

### 19.3 How should CA certificates be organized?

The `cacerts/` directory is a safe location for documentation and mounted public CA material. Real private material should remain outside source control.

### 19.4 How do you avoid leaking secrets in traces?

Mask sensitive inputs and request bodies, filter authorization headers, disable unnecessary network snapshots, and restrict artifact access.

## 20. Database testing

### 20.1 What belongs in database testing?

Database validation is appropriate when an application behavior persists, transforms, or enforces data according to a data contract.

### 20.2 How should database assertions be used?

Prefer API/UI assertions for user behavior and database assertions for state that cannot be observed reliably through public interfaces.

### 20.3 How do you isolate database test data?

Use transactions, unique records, tenant identities, API setup/cleanup, and environment-specific schemas.

### 20.4 What does the repository's in-memory database prove?

It demonstrates CRUD and typed utility behavior. For real interviews, explain that production databases require real connection configuration, migrations, cleanup, credentials, and transaction handling.

## 21. Git and repository questions

### 21.1 What should be in `.gitignore`?

Dependencies, reports, traces, videos, local authentication state, local environment files, generated Allure artifacts, and temporary results.

### 21.2 What should be committed?

Source, configuration templates, lockfiles, test specifications, quality configuration, documentation, and non-sensitive fixture data.

### 21.3 What is a lockfile?

`package-lock.json` records exact dependency resolution for reproducible installs. Use `npm ci` in CI.

### 21.4 npm install versus npm ci

- `npm install`: updates or resolves dependencies locally.
- `npm ci`: performs a clean lockfile-driven install for CI.

## 22. Common coding interview scenarios

### 22.1 Create a test for valid login

```typescript
await loginPage.open(baseURL);
await loginPage.login('tomsmith', 'SuperSecretPassword!');
await secureAreaPage.expectLoaded('tomsmith');
```

Explain why the test should verify the secure route and welcome text instead of only form submission.

### 22.2 Create an invalid login test

```typescript
await loginPage.open(baseURL);
await loginPage.login('invalid', 'invalid');
await expect(loginPage.alert).toHaveText('Invalid credentials');
```

### 22.3 Test inventory filtering

Use visible text and state conditions:

```typescript
await page.getByLabel('Search inventory').fill('key');
await expect(page.getByText('Keyboard - in stock')).toBeVisible();
await expect(page.getByText('Laptop - in stock')).toBeHidden();
```

Explain how accessible labels improve selector stability.

### 22.4 Create a dynamic customer

```typescript
const customer = buildCustomer();
const response = await api.post('/api/customers', customer);
expect(response.status()).toBe(201);
```

### 22.5 Verify an API/UI integration

- Read inventory through API.
- Open secure UI.
- For each API item, verify corresponding visible UI text.

Explain why this test proves integration and may be sensitive to order or dynamic UI behavior.

### 22.6 Implement a retry helper

Use bounded retries for genuinely transient operations, but expose the final error and a delay policy:

```typescript
export async function retry<T>(
  operation: () => Promise<T>,
  attempts = 3,
  delayMilliseconds = 250,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await new Promise((resolve) => setTimeout(resolve, delayMilliseconds * attempt));
      }
    }
  }
  throw lastError;
}
```

Do not retry assertion failures unless there is a deliberate, documented transient-resilience requirement.

### 22.7 Implement a generic data store

```typescript
class Store<T extends { id: string }> {
  private readonly records = new Map<string, T>();

  async insert(record: T): Promise<void> {
    this.records.set(record.id, structuredClone(record));
  }

  async get(id: string): Promise<T | undefined> {
    const record = this.records.get(id);
    return record ? structuredClone(record) : undefined;
  }
}
```

Explain the generic constraint and cloning behavior.

## 23. Technical whiteboard scenarios

### 23.1 Design a login framework

Discuss:

- Page Object
- Auth fixture
- Role-based users
- API login for setup
- Storage state
- Logout cleanup
- Secret management
- Protected-route checks

### 23.2 Design parallel data setup

Discuss:

- Unique keys
- Worker identity
- API setup
- Cleanup ownership
- External queues or database constraints
- Collision handling
- Stale-data expiration

### 23.3 Design a 1,000-test framework

Discuss:

- Test pyramid
- Sharding
- Browser matrix
- Suite ownership
- Reporting and metrics
- Flake governance
- Framework release process
- Developer onboarding
- Environment resiliency

### 23.4 Handle a third-party outage

- Detect unavailable dependency
- Isolate mock or contract tests
- Prevent false defect reports
- Expose environment and service health
- Escalate or skip only with documented criteria
- Add service-level or synthetic checks

### 23.5 Handle a test that fails in CI but passes locally

Consider:

- Browser version
- OS differences
- Time zones and locale
- Parallel workers
- Video/screenshot differences
- Environment URL
- Resource limits
- Shared data
- Feature flags
- Secrets
- Network/DNS/certificate differences
- Changed dependency versions

## 24. Behavioral interview questions

### 24.1 Tell me about a flaky test you fixed

Use a concise STAR format:

- Situation: what failed
- Task: your responsibility
- Action: investigation and fix
- Result: measurable improvement

Include a technical cause and prevention mechanism.

### 24.2 Tell me about a defect automation found

Explain:

- User journey
- Test layer
- Defect severity
- Investigation
- Fix
- Coverage improvement

### 24.3 Tell me about a time you reduced test runtime

Report before/after values if honest:

- Suite runtime
- Parallel workers
- Retry rate
- Developer feedback time
- Test reliability

### 24.4 Tell me about a framework rollout

Discuss:

- Baseline
- Stakeholder needs
- Migration approach
- Pilot suite
- Documentation
- Training
- Adoption metrics
- Backward compatibility

### 24.5 Tell me about a difficult technical disagreement

Demonstrate evidence-based communication, pilot data, risk analysis, and team alignment.

### 24.6 How do you influence a team that dislikes automation?

Start with high-value user journeys, show defects found, improve developer feedback, simplify local setup, and integrate into existing pull-request workflows.

### 24.7 How do you mentor junior engineers?

Use code reviews, pair debugging, locator standards, test design principles, pair-owned incidents, and a formal framework contribution process.

### 24.8 How do you decide test coverage?

Use risk, probability, impact, change frequency, customer-facing impact, integration boundaries, recovery behavior, and cost of test maintenance.

## 25. Most frequently asked rapid-fire answers

### Which language is used?

TypeScript, running on Node.js, using Playwright Test.

### What is Playwright used for?

Cross-browser UI, API, component, accessibility, visual, mobile emulation, tracing, and end-to-end automation.

### What browsers are supported?

Chromium, Firefox, and WebKit.

### What is test isolation?

Each test receives an independent browser context and should create its own data and state.

### What is `baseURL`?

It is the configured application origin used for relative navigation and API requests.

### How does Playwright compare with Selenium?

Playwright has modern auto-waiting, built-in browser context isolation, tracing, API testing, and cross-browser support. Selenium has broader ecosystem and legacy enterprise usage. Selection depends on application, team, and infrastructure.

### What is POM?

Page Object Model separates page interactions and locators from test scenarios.

### What are hooks?

`beforeAll`, `beforeEach`, `afterEach`, and `afterAll` perform suite-level setup and cleanup.

### What is `expect`?

It evaluates web-first assertions and retries assertions until timeout or success.

### How do you handle dynamic elements?

Use stable accessible locators, scoped locators, text patterns, state assertions, and unique application data. Avoid index-only XPath.

### How do you run a specific test?

```powershell
npx playwright test tests/example.spec.ts
npx playwright test -g "login page"
```

### How do you rerun failures?

```powershell
npx playwright test --last-failed
```

### How do you generate reports?

```powershell
npm run report
npm run allure:report
```

### How do you run smoke tests?

```powershell
npm run test:smoke
```

### How do you run all quality checks?

```powershell
npm run ci
```

## 26. 30-day preparation schedule

### Week 1: fundamentals

- Install Playwright
- Understand browser, context, and page
- Practice locators
- Practice assertions
- Create 10 simple tests
- Learn Trace Viewer

### Week 2: framework

- Page Objects
- Fixtures
- API tests
- Test data builders
- Environment configuration
- Parallel execution

### Week 3: quality and operations

- Debugging
- Flake diagnosis
- Accessibility
- Visual testing
- Docker
- Reporting
- CI/CD

### Week 4: interview readiness

- Prepare 5-minute demo
- Prepare 4 STAR stories
- Practice architecture answers
- Explain every trade-off
- Complete a mock interview
- Review weak topics

## 27. Practical exercises

### Exercise 1

Explain the framework while opening:

- `package.json`
- `playwright.config.ts`
- `src/support/fixture.ts`
- `src/pages/LoginPage.ts`
- `tests/example.spec.ts`

### Exercise 2

Run:

```powershell
npm run test:chromium
npm run test:smoke
npm run test:a11y
npm run ci
```

### Exercise 3

Change a selector and intentionally break a test. Reproduce, inspect trace, and fix it.

### Exercise 4

Add a test for a blocked inventory result. Explain setup and assertion choices.

### Exercise 5

Add a generated customer API test. Verify status and response fields.

### Exercise 6

Run one test with tracing and open it:

```powershell
npx playwright test tests/example.spec.ts --trace on
npx playwright show-trace test-results\trace.zip
```

### Exercise 7

Design a 100-worker data isolation strategy on a whiteboard.

### Exercise 8

Explain how you would stop false positive CI retries from hiding production defects.

### Exercise 9

Describe how you would replace a Selenium suite with this framework in 6–8 weeks.

### Exercise 10

Give a 5-minute live interview presentation using only architecture and test execution evidence.

## 28. Interview checklist

Before the interview:

- Framework runs successfully
- Browser artifacts open correctly
- HTML report opens correctly
- Smoke command is ready
- API test command is ready
- Accessibility test command is ready
- CI workflow is understood
- Docker commands are understood
- Secret handling is explained without real secrets
- Page Object ownership is clear
- Four STAR stories are prepared
- 5-minute live demo is rehearsed
- Trade-offs are prepared
- Weak areas are reviewed

## 29. Final 10 senior-level answers

1. Design for isolation, not merely parallelism.
2. API tests for contracts and setup, UI tests for critical journeys.
3. Web-first assertions replace arbitrary waiting.
4. Role locators improve accessibility and test stability.
5. Fixtures create and tear down test resources.
6. Retries diagnose infrastructure instability but must be measured.
7. Quality gates evaluate maintainability and defect prevention, not only pass counts.
8. Traces and network evidence reduce time to diagnosis.
9. Secret stores and runtime certificate mounting prevent credential exposure.
10. Framework architecture exists to improve engineering feedback, team onboarding, and release confidence.

## Detailed answer framework

A strong interview answer should not stop at a definition. Use this sequence:

1. **Clarify scope** - browser, API, environment, user role, and success/failure criteria.
2. **Explain responsibility** - which system or test layer owns the behavior.
3. **Describe design** - setup, action, assertion, cleanup, and artifact strategy.
4. **Show code** - keep one focused example runnable and easy to explain.
5. **Explain stability** - locator strategy, waiting, isolation, and unique data.
6. **Discuss failure** - traces, logs, network evidence, retries, and root cause.
7. **State trade-offs** - cost, coverage, maintenance, and CI runtime.
8. **Describe production improvement** - metrics, secret stores, contract checks, and ownership.

### Example: answering a locator question

Weak answer:

> I use XPath and add waits.

Detailed answer:

> I prefer role and label locators because they describe user-visible semantics and support accessibility. CSS locators are useful for stable test hooks or presentational areas. I use web-first assertions instead of fixed waits. If the locator resolves to multiple elements, I scope it by region, row, or accessible name. I inspect the trace and accessibility tree before changing a locator. In production, I also add test identifiers only when semantic locators cannot uniquely describe the element.

### Example: answering a flakiness question

A detailed response should include:

- Browser and application state
- Parallel worker collisions
- Shared or stale test data
- Timing assumptions
- Third-party dependencies
- Environment resource limits
- Browser-specific behavior
- Trace and network evidence
- Reproducible rerun strategy
- A prevention mechanism

### Installation troubleshooting

#### `node` or `npm` is not recognized

- Reopen all terminal windows after installing Node.js.
- Confirm `node --version` and `npm --version`.
- Verify Node installation under `C:\Program Files\nodejs\` or the selected package manager path.
- Check the Windows `PATH` environment variable.

#### `npx playwright install` is slow or fails

- Confirm internet and proxy access.
- Verify enough disk space.
- Retry only Chromium if WebKit and Firefox are not required locally.
- On Linux or CI, use `npx playwright install --with-deps`.
- Avoid repeatedly installing global browsers; local project scripts should use the same installed package version.

#### TypeScript cannot find Playwright types

- Run `npm install --save-dev @playwright/test typescript @types/node`.
- Confirm imports use `@playwright/test`.
- Confirm `tsconfig.json` includes `"types": ["node"]` and includes test source files.
- Run `npx tsc --noEmit` to verify project types independently from Playwright execution.

#### Browser executable is missing

- Run `npx playwright install` or `npx playwright install chromium`.
- Run `npx playwright install --with-deps chromium` for missing Linux system libraries.
- Verify `npx playwright --version` and `npx playwright install --dry-run` when diagnosing an environment mismatch.

#### The demo server is not reachable

- Run `npm run demo`.
- Open `http://127.0.0.1:4173/api/status`.
- Confirm no other process uses port 4173.
- Set `DEMO_PORT` or `BASE_URL` intentionally if the default port is occupied.
- For Docker, ensure the demo server is reachable from the container network.

## Navigation

- [Scenario index](SCENARIO_BASED_INTERVIEW_QUESTIONS.md)
- [UI scenarios](scenarios/ui/01-beginner.md)
- [API scenarios](scenarios/api/01-beginner.md)
- [Advanced UI scenarios](scenarios/ui/03-advanced.md)
- [Advanced API scenarios](scenarios/api/03-advanced.md)
