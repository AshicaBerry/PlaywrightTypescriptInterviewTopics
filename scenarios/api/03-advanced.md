# API Advanced Scenario Questions

## Scenario 1: OAuth2 client credentials

**Question:** Add OAuth2 authentication to API tests.

**Detailed answer:**

- The automation process requests a token from the token endpoint.
- Validate scopes and audience.
- Cache token until near expiration.
- Refresh after expiry.
- Store client secrets in a secret manager or CI variables.
- Use test tenant and least-privilege automation role.
- Mask tokens in reports and traces.

```typescript
async function getAccessToken(request: any): Promise<string> {
  const response = await request.post(process.env.OAUTH_TOKEN_URL!, {
    form: {
      grant_type: 'client_credentials',
      client_id: process.env.OAUTH_CLIENT_ID!,
      client_secret: process.env.OAUTH_CLIENT_SECRET!,
      scope: 'orders.read',
    },
  });

  if (!response.ok()) throw new Error(`OAuth token request failed: ${response.status()}`);
  const body = (await response.json()) as { access_token: string };
  return body.access_token;
}
```

**Production concern:** Use typed `APIRequestContext` and fail clearly if environment variables are missing. Do not use real customer permissions for automation.

---

## Scenario 2: Contract testing across teams

**Question:** How do you prevent provider and consumer contract drift?

**Answer:**

- Publish consumer contracts for required fields and semantics.
- Run provider verification in provider CI.
- Include backward compatibility rules.
- Treat new required fields and removed fields as breaking changes.
- Version APIs or use additive evolution.
- Validate runtime JSON schemas.
- Add breaking-change review for public APIs.

**Example:** Zod validates runtime response. OpenAPI validates documented shape. A consumer contract verifies only fields the UI actually uses.

---

## Scenario 3: Eventual consistency

**Question:** Create a customer through API and search for it later. It may not appear immediately.

**Answer:**

- Do not poll with `waitForTimeout`.
- Use bounded polling with state and timeout.
- Retry GET/search only.
- Verify no duplicate records after delay.
- Confirm whether the API should be strongly or eventually consistent.
- Expose correlation IDs and event timestamps in failures.

```typescript
for (let attempt = 0; attempt < 10; attempt += 1) {
  const response = await request.get(`https://example.invalid/search?q=customer`);
  const body = (await response.json()) as { items: unknown[] };
  if (body.items.length > 0) break;
  await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
}
```

**Production improvement:** Use an API search-index wait or explicit status endpoint rather than arbitrary retries.

---

## Scenario 4: API retries and circuit breakers

**Question:** Design safe retry behavior for downstream APIs.

**Answer:**

- Retry only transient or idempotent operations.
- Use bounded retry count and exponential backoff.
- Add jitter to avoid retry storms.
- Honor `Retry-After` when present.
- Open a circuit breaker after repeated failures.
- Correlate with request IDs.
- Avoid retrying validation, authorization, or permanent 4xx responses.

```typescript
const retryableStatus = [429, 502, 503, 504].includes(response.status());
```

---

## Scenario 5: Multi-tenant isolation

**Question:** How do API tests prevent one tenant from seeing another tenant's data?

**Answer:**

- Test dedicated tenant IDs and users.
- Use least-privilege automation identities.
- Validate both positive and negative authorization cases.
- Test direct-object IDs from another tenant.
- Avoid sequential shared tenant cleanup.
- Include tenant ID in audit and failure evidence.
- Redact real tenant/customer data from artifacts.

**Negative test:** Retrieve a valid object ID belonging to Tenant A using Tenant B credentials and expect 403 or 404 according to the security contract.

---

## Scenario 6: Secrets and certificate testing

**Question:** Test an mTLS-protected API.

**Answer:**

- Mount client certificate and key during runtime.
- Use dedicated test certificates.
- Store private keys in secret managers or CI-protected volumes.
- Never print private key contents.
- Validate certificate expiration and trust chain.
- Test missing, expired, wrong-CA, and revoked certificates in isolated environments.
- Rotate certificates and test before expiry.

```typescript
// Playwright request fixture supports client certificates through request fixture configuration.
// Supply paths and passwords using environment variables; never commit them.
```

---

## Scenario 7: API observability

**Question:** A test received HTTP 500. How do you make diagnosis fast?

**Answer:** Attach:

- Request method and sanitized URL
- Status and response body
- Correlation IDs
- Test/environment identity
- Retry attempt
- Start and duration
- Browser/API test name
- Commit and pipeline metadata
- Server trace/log link

Never attach authorization headers or secret payload fields.

---

## Scenario 8: Backward compatibility

**Question:** How do you evolve an API without breaking consumers?

**Answer:**

- Prefer additive fields and optional parameters.
- Maintain old endpoint versions for agreed support windows.
- Deprecate before removal.
- Publish migration timelines.
- Run consumer contract tests.
- Validate unknown JSON fields if forward compatibility is required.
- Track breaking-change approvals.

**Breaking example:** Renaming `customerId` to `id`, making a field required, or changing status semantics.

---

## Scenario 9: GraphQL advanced testing

**Question:** Why is a GraphQL HTTP 200 not enough?

**Answer:**

- Validate top-level `errors`.
- Validate `data` shape.
- Validate field-level authorization.
- Test partial failures and nullability.
- Limit query depth/complexity.
- Test fragments and aliases.
- Verify batching and rate limits.
- Avoid snapshots of massive responses.

```typescript
const body = (await response.json()) as {
  data?: unknown;
  errors?: Array<{ message: string }>;
};
expect(body.errors).toBeUndefined();
expect(body.data).toBeDefined();
```

---

## Scenario 10: Security testing

**Question:** What API security scenarios should automation cover?

**Answer:**

- Missing and malformed bearer tokens
- Expired and revoked tokens
- Wrong audience/issuer
- RBAC and ABAC authorization
- Horizontal privilege escalation
- Vertical privilege escalation
- IDOR/direct-object access
- SQL/command/HTML injection payload handling
- Excessive payload and file size
- Rate limiting and abuse
- CORS behavior
- Sensitive data in responses
- Security headers
- Audit event creation

**Important:** Run these against authorized test environments only. Document scope and avoid destructive payloads or real customer data.

---

## Scenario 11: API test environment strategy

**Question:** How do you choose isolated versus shared API environments?

**Answer:**

- Shared stable environments catch integration issues but create data collisions.
- Isolated tenants or namespaces improve repeatability.
- Ephemeral environments catch deployment and infrastructure issues but cost more.
- Contract tests may run in CI without a full environment.
- Synthetic monitoring can run in production only with approved safe requests.

**Recommendation:** Combine contract tests in CI, integration suites in an isolated staging environment, and limited synthetic checks in production.
