# API Beginner Scenario Questions

## Scenario 1: GET and status validation

**Question:** Verify `/api/status` returns HTTP 200 and a service status of `ok`.

**Detailed answer:**

- Use Playwright's `request` fixture for API-only testing.
- Validate status through `response.ok()` or exact status.
- Parse JSON once and assert meaningful fields.
- API tests do not need a browser context.

```typescript
import { test, expect } from '@playwright/test';

test('health endpoint is available', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/status`);

  expect(response.ok()).toBe(true);
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({
    status: 'ok',
  });
});
```

**Follow-up:** `ok()` versus exact status?

**Answer:** `ok()` accepts 2xx; exact status is useful when endpoint behavior must be precise, such as HTTP 201 for creation.

---

## Scenario 2: POST login

**Question:** Send valid and invalid login payloads and verify responses.

```typescript
import { test, expect } from '@playwright/test';

test('valid login returns authenticated result', async ({ request, baseURL }) => {
  const response = await request.post(`${baseURL}/api/login`, {
    data: {
      username: 'tomsmith',
      password: 'SuperSecretPassword!',
    },
  });

  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({
    authenticated: true,
    token: 'demo-token',
  });
});

test('invalid login returns unauthorized', async ({ request, baseURL }) => {
  const response = await request.post(`${baseURL}/api/login`, {
    data: { username: 'invalid', password: 'invalid' },
  });

  expect(response.status()).toBe(401);
  expect(await response.json()).toMatchObject({ authenticated: false });
});
```

**Security:** Never put real passwords or secrets in test source. Use environment variables or secret stores.

---

## Scenario 3: Validate headers

**Question:** Verify response content type and custom headers.

```typescript
import { test, expect } from '@playwright/test';

test('inventory response is JSON', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/items`);

  expect(response.headers()['content-type']).toContain('application/json');
  expect(response.ok()).toBe(true);
});
```

**Detailed answer:** Header validation is appropriate for cache, content type, correlation ID, rate limit, authentication challenge, and download requirements.

---

## Scenario 4: Validate JSON array

**Question:** Verify `/api/items` contains known names and an availability value.

```typescript
import { test, expect } from '@playwright/test';

test('inventory contract contains expected products', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/items`);
  const items = (await response.json()) as Array<{
    id: number;
    name: string;
    availability: string;
  }>;

  expect(items).toHaveLength(3);
  expect(items.map((item) => item.name)).toEqual(['Laptop', 'Keyboard', 'Monitor']);

  for (const item of items) {
    expect(['in-stock', 'backordered']).toContain(item.availability);
  }
});
```

**Avoid:** Exact array order if the API explicitly supports unordered results. Validate set membership or sorting contract instead.

---

## Scenario 5: Create customer

**Question:** Post a customer and verify HTTP 201.

```typescript
import { test, expect } from '@playwright/test';

test('customer creation returns generated entity', async ({ request, baseURL }) => {
  const customer = {
    username: `customer_${Date.now()}`,
    email: `customer_${Date.now()}@example.test`,
    firstName: 'Test',
    lastName: 'Customer',
  };

  const response = await request.post(`${baseURL}/api/customers`, {
    data: customer,
  });

  expect(response.status()).toBe(201);
  expect(await response.json()).toMatchObject({
    username: customer.username,
    email: customer.email,
  });
});
```

**Follow-up:** How should parallel tests generate values?

**Answer:** Use Faker plus a cryptographically unique suffix or worker/tenant namespace. Do not use `Date.now()` for concurrent tests unless collision probability is acceptable.

---

## Scenario 6: Required-field validation

**Question:** Send an empty customer payload and verify a 400 response.

```typescript
import { test, expect } from '@playwright/test';

test('customer creation rejects missing fields', async ({ request, baseURL }) => {
  const response = await request.post(`${baseURL}/api/customers`, { data: {} });

  expect(response.status()).toBe(400);
  expect(await response.json()).toMatchObject({
    error: 'username and email are required',
  });
});
```

**Production improvement:** Validate an error code and field map rather than an exact human-readable message.

---

## Scenario 7: Bearer authentication

**Question:** Send an Authorization header.

```typescript
import { test, expect } from '@playwright/test';

test('protected endpoint rejects missing token', async ({ request, baseURL }) => {
  const response = await request.get(`${baseURL}/api/customers`);
  expect(response.status()).toBe(200); // Replace with protected endpoint in production.
});

// In a real API:
// extraHTTPHeaders: { Authorization: `Bearer ${process.env.API_TOKEN}` }
```

**Detailed answer:** Create and pass tokens from environment variables or setup fixtures. Treat the same request without the token as unauthorized and test wrong audience, expired token, revoked token, and insufficient role separately.

---

## Scenario 8: GraphQL-style POST

**Question:** Explain how Playwright sends a GraphQL request.

```typescript
import { test, expect } from '@playwright/test';

test('GraphQL inventory query', async ({ request }) => {
  const response = await request.post('https://example.invalid/graphql', {
    data: {
      query: `query Inventory { items { id name availability } }`,
    },
  });

  // Validate 200, GraphQL errors array, and data shape.
  expect(response.status()).toBeDefined();
});
```

**Detailed answer:** GraphQL may return HTTP 200 while containing `errors`. Status validation alone is insufficient. Assert `errors` is absent and validate the expected `data` shape.

---

## Scenario 9: Basic retry

**Question:** A health endpoint may take a few seconds after deployment. How do you wait safely?

```typescript
import { test, expect } from '@playwright/test';

async function waitForStatus(request: any, baseURL: string): Promise<void> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const response = await request.get(`${baseURL}/api/status`);
    if (response.ok()) return;
    await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
  }

  throw new Error('Service did not become healthy');
}

test('waits for deployed service', async ({ request, baseURL }) => {
  await waitForStatus(request, baseURL ?? 'http://127.0.0.1:4173');
});
```

**Review concern:** A typed `APIRequestContext` is preferable instead of `any`, and retry budget/timeout should be visible.

---

## Scenario 10: CRUD flow

**Question:** Create, retrieve, update, and delete a record using API calls.

```typescript
import { test, expect } from '@playwright/test';

test('CRUD customer flow', async ({ request, baseURL }) => {
  const created = await request.post(`${baseURL}/api/customers`, {
    data: {
      username: `crud_${Date.now()}`,
      email: `crud_${Date.now()}@example.test`,
    },
  });
  expect(created.status()).toBe(201);

  const listed = await request.get(`${baseURL}/api/customers`);
  expect(listed.ok()).toBe(true);

  // Add PUT/PATCH/DELETE calls only when those endpoints exist.
});
```

**Detailed answer:** A senior candidate should explain setup/cleanup, idempotency, partial update semantics, eventual consistency, and test isolation rather than merely chaining requests.
