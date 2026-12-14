# UI Advanced Scenario Questions

## Scenario 1: Design framework for 1,000 UI tests

**Question:** How would you design Playwright for a large enterprise suite?

**Detailed answer:**

- Organize suites by risk and ownership.
- Reserve UI for critical end-to-end journeys.
- Use API setup and contract tests for lower-level verification.
- Add Page Objects and component objects only where reuse justifies abstraction.
- Use typed fixtures for domain dependencies.
- Split smoke, merge, nightly, visual, and environment suites.
- Shard tests across runners.
- Publish HTML/Allure reports and CI artifacts.
- Track flake, runtime, retry, and defect-detection metrics.
- Define framework ownership and review policies.

```typescript
export default defineConfig({
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 4 : undefined,
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

**Trade-off:** More browser matrix coverage improves confidence but increases runtime and infrastructure cost. Risk-based matrix selection is usually better than running every test everywhere.

---

## Scenario 2: Protect test isolation under 20 workers

**Question:** How do you prevent shared data and browser state from breaking parallel tests?

**Answer:**

- Use separate browser contexts.
- Generate unique data in each test.
- Set up data through API and clean it in fixture teardown.
- Avoid singleton state in Node modules.
- Scope test accounts or tenants.
- Use worker-specific database schemas or test namespaces where feasible.
- Centralize cleanup failures and expiration jobs.

```typescript
export const test = base.extend<{ customer: Customer }>({
  customer: async ({ api }, use) => {
    const customer = await api.createCustomer(buildCustomer());
    await use(customer);
    await api.deleteCustomer(customer.id);
  },
});
```

**Follow-up:** What if the test crashes before cleanup?

**Answer:** Use API expiration, scheduled cleanup, tenant namespaces, or unique data patterns rather than trusting test teardown. Trace cleanup failures and delete stale data safely.

---

## Scenario 3: Visual regression strategy

**Question:** Introduce visual testing without making it noisy.

**Answer:**

- Snapshot stable components rather than entire changing dashboards.
- Mask dynamic content.
- Freeze clocks and data.
- Keep fonts, viewport, locale, and animation settings consistent.
- Approve baseline changes by pull request.
- Compare browser/OS-specific baselines.
- Combine visual tests with functional assertions.

```typescript
await expect(page).toHaveScreenshot('secure-area.png', {
  mask: [page.getByTestId('timestamp')],
  animations: 'disabled',
  maxDiffPixelRatio: 0.01,
});
```

**Trade-off:** Pixel-level baselines catch visual drift but are sensitive to environment differences. Use them where visual appearance is itself a requirement.

---

## Scenario 4: Replace Selenium suite

**Question:** How would you migrate a Selenium suite to Playwright?

**Answer:**

1. Inventory tests and mark risk tiers.
2. Remove duplicate tests and low-value scenarios.
3. Migrate smoke suite first.
4. Introduce Playwright locators and fixtures before translating all code.
5. Use API setup for slow Selenium setup flows.
6. Run old and new suites side by side.
7. Compare defect and flake metrics.
8. Adopt browser and CI matrix gradually.
9. Train and document standards.
10. Retire Selenium only after stability criteria are met.

**Interview expectation:** Migration is risk and cost management, not a mechanical line-by-line rewrite.

---

## Scenario 5: Third-party outage UI behavior

**Question:** Your payment provider is unavailable. How do tests behave?

**Answer:**

- Mock provider failure in UI resilience tests.
- Contract-test expected provider error mapping.
- Monitor real provider status in integration environment.
- Avoid running real-money or destructive calls.
- Preserve service status in test reports.
- Test retries, timeout, cancellation, and duplicate transaction prevention.

```typescript
await page.route('**/api/payment', (route) =>
  route.fulfill({
    status: 503,
    contentType: 'application/json',
    body: JSON.stringify({ error: 'Payment provider unavailable' }),
  }),
);
```

---

## Scenario 6: CI failure governance

**Question:** How do retries and quarantining fit in a senior framework?

**Answer:**

- Retry infrastructure-sensitive failures once in CI.
- Record original failure separately.
- Alert owners for retry-heavy tests.
- Quarantine only with owner, ticket, expiry, and retry budget.
- Block merge for persistent new defects.
- Report flake rate and time in quarantine.

```typescript
retries: process.env.CI ? 1 : 0;
```

**Key concern:** A globally high retry value can convert real defects into late or ignored failures.

---

## Scenario 7: Framework observability

**Question:** Which metrics would you report to engineering leadership?

**Answer:**

- Suite pass rate and duration
- Flake rate
- Time to detect and diagnose defects
- Test environment health
- Browser and OS failure distribution
- Retry frequency
- Artifact availability
- Defects escaped or detected by automation
- Coverage by critical risk, not line coverage alone
- Framework adoption and migration progress

**Code/artifact strategy:** Preserve trace, network, logs, context, commit, environment, and test metadata with every CI failure.

---

## Scenario 8: Authentication migration

**Question:** Migrate tests from passwords to OAuth2/SSO.

**Answer:**

- Move credentials to CI secret stores.
- Create dedicated automation identities.
- Test OAuth redirects and callback behavior in isolated tenant.
- Use API/token setup for unrelated tests.
- Add session expiration and refresh coverage.
- Mask tokens in traces and logs.
- Rotate secrets regularly.
- Never store production passwords or MFA bypass secrets in source control.

---

## Scenario 9: Shift from UI to contract testing

**Question:** How would you reduce UI duplication for an API-heavy application?

**Answer:**

- API contract tests validate status, body, fields, types, and validation.
- UI tests verify critical presentation and navigation.
- Integration tests verify a representative end-to-end journey.
- Remove UI cases that only test backend field validation.
- Add consumer and provider contract checks for public or shared interfaces.

**Example:** 20 UI cases for required customer fields become API validation tests plus one UI error-rendering test.

---

## Scenario 10: Cross-browser differences

**Question:** A test passes in Chromium and Firefox but fails in WebKit.

**Answer:**

- Compare trace and accessibility tree.
- Compare CSS support and browser rendering.
- Inspect polyfills and JavaScript compatibility.
- Verify form, focus, or media behavior.
- Check user-agent assumptions.
- Distinguish product defect from automation assumption.
- Add a browser-specific workaround only when the workaround matches real application behavior.

```typescript
test('browser-specific behavior', async ({ page, browserName }) => {
  await page.goto('http://127.0.0.1:4173/login');

  if (browserName === 'webkit') {
    // WebKit-specific verification, such as a real known rendering constraint.
  }

  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
});
```
