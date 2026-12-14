# API Intermediate Scenario Questions

## Scenario 1: Contract test with Zod

**Question:** Validate `/api/items` using a runtime schema.

```typescript
import { test, expect } from '@playwright/test';
import { z } from 'zod';

const inventoryItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  availability: z.enum(['in-stock', 'backordered']),
});

const inventorySchema = z.array(inventoryItemSchema);

test('inventory response matches contract', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/items`);
  expect(response.status()).toBe(200);

  const parsed = inventorySchema.safeParse(await response.json());
  expect(parsed.success, JSON.stringify(parsed)).toBe(true);
});
```

**Detailed answer:** Zod validates types and values at runtime. TypeScript interfaces validate source at compile time but cannot inspect JSON received from a server.

---

## Scenario 2: Typed API client fixture

**Question:** Encapsulate API base URL and requests in a typed fixture.

```typescript
import { test as base, APIRequestContext, APIResponse } from '@playwright/test';

class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseURL: string,
  ) {}

  get(path: string): Promise<APIResponse> {
    return this.request.get(`${this.baseURL}${path}`);
  }

  post(path: string, data: unknown): Promise<APIResponse> {
    return this.request.post(`${this.baseURL}${path}`, { data });
  }
}

export const test = base.extend<{ api: ApiClient }>({
  api: async ({ request, baseURL }, use) => {
    await use(new ApiClient(request, baseURL ?? 'http://127.0.0.1:4173'));
  },
});
```

**Trade-off:** An API client improves reuse but can hide HTTP behavior. Keep status and raw response accessible for negative tests.

---

## Scenario 3: Authentication fixture

**Question:** Log in once through API and attach an Authorization header to protected requests.

```typescript
import { test as base } from '@playwright/test';

type AuthFixtures = { token: string };

export const test = base.extend<AuthFixtures>({
  token: async ({ request, baseURL }, use) => {
    const login = await request.post(`${baseURL}/api/login`, {
      data: {
        username: process.env.API_USERNAME,
        password: process.env.API_PASSWORD,
      },
    });

    const body = (await login.json()) as { token: string };
    await use(body.token);
  },
});
```

**Security follow-up:** Mask credentials and headers in logs, traces, and artifacts. Rotate automation identities. Use dedicated test environments and narrow permissions.

---

## Scenario 4: Pagination

**Question:** Retrieve all pages and validate no duplicates.

```typescript
import { test, expect } from '@playwright/test';

test('paginated customers have no duplicates', async ({ request }) => {
  const pageSize = 20;
  const ids = new Set<string>();

  for (let page = 1; page <= 5; page += 1) {
    const response = await request.get(
      `https://example.invalid/customers?page=${page}&limit=${pageSize}`,
    );
    if (response.status() === 404) break;

    const data = (await response.json()) as { items: Array<{ id: string }> };
    for (const item of data.items) ids.add(item.id);
  }

  expect(ids.size).toBeGreaterThan(0);
});
```

**Detailed answer:** Use API-provided cursors or links instead of assuming numeric pages. Validate repeated IDs, missing pages, final-page state, stable sorting, and consistency under concurrent writes.

---

## Scenario 5: Rate limiting

**Question:** Test a 429 response safely.

**Answer:** Do not intentionally flood shared environments. Use an isolated tenant or mocked gateway in a test environment. Verify `429`, `Retry-After`, no destructive work, and exponential backoff policy.

```typescript
const response = await request.get('https://example.invalid/api/status');
if (response.status() === 429) {
  const retryAfter = response.headers()['retry-after'];
  expect(retryAfter).toBeTruthy();
}
```

**Follow-up:** How does idempotency help retries?

**Answer:** An idempotency key prevents duplicate creates or payments when the client retries after timeout or uncertain delivery.

---

## Scenario 6: Request and response mocking

**Question:** Mock a third-party API in a browser or API test.

```typescript
import { test, expect } from '@playwright/test';

test('third-party outage is handled', async ({ page }) => {
  await page.route('**/api/provider', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Provider unavailable' }),
    }),
  );

  await page.goto('http://127.0.0.1:4173/secure');
  await expect(page).toHaveURL(/secure|login/);
});
```

**Production note:** Mocking proves client behavior. Contract or integration tests prove provider compatibility and real HTTP behavior.

---

## Scenario 7: Timeout and cancellation

**Question:** Test a slow API without hanging the suite.

```typescript
import { test, expect } from '@playwright/test';

test('slow request is handled', async ({ request }) => {
  const response = await request.get('https://example.invalid/slow', {
    timeout: 5_000,
  });

  expect(response.status()).toBeDefined();
});
```

**Detailed answer:** Configure API timeout separately from test timeout. Define failure behavior for upstream latency. Test the UI cancellation state and server cancellation semantics.

---

## Scenario 8: Conditional and `multipart/form-data` requests

**Question:** Upload a file through an API.

```typescript
const response = await request.post('https://example.invalid/upload', {
  multipart: {
    file: {
      name: 'invoice.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('test-pdf-content'),
    },
  },
});
```

**Follow-up:** What additional validation is needed?

**Answer:** Validate size limits, file type, virus scanning, checksum, filename sanitization, MIME spoofing, storage location, cleanup, and duplicate upload behavior.

---

## Scenario 9: API/UI integration

**Question:** Create a customer through API and verify it in the UI.

**Answer:**

1. Generate unique customer data.
2. Create through API.
3. Open UI login or navigate to customer section.
4. Search or open the customer.
5. Assert UI fields against API response.
6. Delete through API in teardown.

This reduces UI setup while preserving real end-to-end integration evidence.

---

## Scenario 10: Idempotency and duplicate calls

**Question:** Send the same create request twice.

**Answer:**

- Without an idempotency key, the API may create duplicate records.
- With an idempotency key, repeated calls should return the original result or produce no duplicate.
- Test status, response consistency, database count, and retry logs.
- Never rely on unique generated IDs for two logically identical requests.
