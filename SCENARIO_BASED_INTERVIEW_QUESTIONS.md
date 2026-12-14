# Scenario-Based Playwright Interview Questions

This guide contains practical UI and API interview scenarios from beginner to senior level. Every scenario should be answered in four parts:

1. **Requirements and assumptions** - identify the user, environment, browser, and test evidence.
2. **Test design** - define setup, action, assertion, cleanup, and failure diagnostics.
3. **Code** - show the smallest maintainable Playwright implementation.
4. **Trade-offs** - explain flakiness, test-pyramid placement, security, parallelism, and production improvements.

## Recommended live-coding order

### Beginner

Start with a simple user journey:

1. Open the login page.
2. Validate accessible controls.
3. Enter valid credentials.
4. Assert secure navigation.
5. Enter invalid credentials.
6. Assert an error and no protected content.

### Intermediate

Demonstrate maintainability:

1. Refactor login into a Page Object.
2. Supply Page Objects through fixtures.
3. Generate unique API data.
4. Use storage state for unrelated tests.
5. Handle API mocking and network failures.
6. Use role locators and web-first assertions.

### Advanced

Demonstrate engineering leadership:

1. Design a 1,000-test framework.
2. Define smoke, merge, nightly, visual, and accessibility suites.
3. Plan parallel data isolation and cleanup.
4. Integrate contracts and API validation.
5. Handle OAuth, mTLS, rate limits, and multi-tenancy.
6. Publish traces and reports in CI.
7. Govern retries and flaky tests.

## UI scenarios

The UI collection separates browser implementation detail from API responsibility.

- [UI beginner scenarios](scenarios/ui/01-beginner.md)
  - Page title and controls
  - Valid and invalid login
  - Checkboxes and dropdowns
  - Alerts
  - Frames
  - Upload and download
  - Dynamic elements
  - Logout

- [UI intermediate scenarios](scenarios/ui/02-intermediate.md)
  - Page Objects
  - Custom fixtures
  - Popup windows
  - Network response assertions
  - Backend mocking
  - Storage state
  - Parallel isolation
  - Mobile emulation
  - Accessibility
  - Flake diagnosis

- [UI advanced scenarios](scenarios/ui/03-advanced.md)
  - Enterprise framework design
  - 20-worker isolation
  - Visual regression strategy
  - Selenium migration
  - Third-party outages
  - Retry governance
  - Framework observability
  - SSO/OAuth migration
  - Test-pyramid reduction
  - Cross-browser differences

## API scenarios

The API collection covers protocol, contract, security, and test-architecture decisions.

- [API beginner scenarios](scenarios/api/01-beginner.md)
  - GET and status codes
  - Login POST requests
  - Headers
  - JSON arrays
  - Customer creation
  - Validation errors
  - Bearer authentication
  - GraphQL status behavior
  - Service retries
  - CRUD flows

- [API intermediate scenarios](scenarios/api/02-intermediate.md)
  - Zod schemas
  - Typed API clients
  - Authentication fixtures
  - Pagination
  - Rate limiting
  - Request mocking
  - Timeout handling
  - Multipart uploads
  - API/UI integration
  - Idempotency

- [API advanced scenarios](scenarios/api/03-advanced.md)
  - OAuth2 client credentials
  - Consumer/provider contract testing
  - Eventual consistency
  - Retry and circuit-breaker patterns
  - Multi-tenant authorization
  - mTLS certificates
  - API observability
  - Backward compatibility
  - GraphQL errors
  - Security testing
  - Environment strategy

## Local scenario environment

Start the repository demo:

```powershell
npm run demo
```

Use:

- Login UI: `http://127.0.0.1:4173/login`
- Secure UI: `http://127.0.0.1:4173/secure`
- Health API: `http://127.0.0.1:4173/api/status`
- Items API: `http://127.0.0.1:4173/api/items`
- Login API: `http://127.0.0.1:4173/api/login`
- Customer API: `http://127.0.0.1:4173/api/customers`

Demo login:

```text
Username: tomsmith
Password: SuperSecretPassword!
```

## Public practice APIs

For additional interview practice, public APIs can demonstrate protocol concepts. An interviewer should not require reliance on public availability or shared mutable data.

Examples:

- JSONPlaceholder: CRUD and JSON behavior
- httpbin: HTTP methods, status codes, headers, and authentication
- ReqRes: Authentication and mock API patterns
- The Internet (Heroku): UI elements, dialogs, frames, uploads, and downloads

Prefer these as learning references. A production framework should use controlled environments and dedicated test data.

## Interview answer template

### Example answer structure

> I would first identify whether the requirement is UI presentation, API behavior, or an integration contract. For login UI coverage, I would test valid login, invalid login, logout, protected-route access, and session expiration. For setup in unrelated tests, I would prefer API authentication or storage state. The test would use role locators, web-first assertions, independent browser context, unique data, trace artifacts, and cleanup. I would keep API field validation in contract tests rather than duplicate it across the UI.

### Senior follow-up template

> The trade-off is not between Page Objects and no Page Objects; it is about maintainability and abstraction cost. I would define ownership, data lifecycle, browser matrix, CI reporting, retry policy, and framework support before scaling. UI tests protect customer-visible journeys, API tests protect contracts and business rules, and visual tests protect appearance only where visual output is the requirement.

## Recommended practice schedule

### Day 1

- Locators
- Assertions
- Login scenario
- Invalid login scenario

### Day 2

- Dropdowns
- Checkboxes
- Alerts
- Frames
- Upload/download

### Day 3

- Page Objects
- Fixtures
- Network mocking
- Storage state

### Day 4

- API status and JSON
- Zod contracts
- Authentication headers
- CRUD

### Day 5

- Pagination
- Rate limits
- OAuth
- mTLS
- Security scenarios

### Day 6

- Parallelism
- Sharding
- CI/CD
- Docker
- Reporting

### Day 7

- Mock interview
- 5-minute demo
- 3 live-coding scenarios
- 4 behavioral stories
