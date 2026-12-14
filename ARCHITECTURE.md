# Framework Architecture

## Goals

- Independent and repeatable tests
- Fast developer feedback
- Clear separation of UI, API, data, and infrastructure concerns
- Environment and secret-safe execution
- Observable failures in CI

## Layers

```text
Tests
  -> Fixtures
     -> Page Objects
        -> Action/Check helpers
     -> API client
  -> Test data builders
  -> Demo application or real environment
```

## Page Object Model

Page Objects expose locators and business operations. Assertions generally remain in tests so failures describe test intent rather than page implementation.

## Fixtures

Playwright fixtures provide dependency injection. A fixture creates only the object needed by a test and performs cleanup when applicable.

## API Strategy

API tests validate status, authentication, payload contracts, validation behavior, and error handling. API setup may reduce UI setup cost and preserve E2E coverage for critical journeys.

## Test Data

Faker generates unique data. Fixed credentials are isolated to the demo environment. For real systems, use builders plus API setup and cleanup.

## Environments

`BASE_URL` overrides the environment. Zod validates configuration at startup. CI secrets must be supplied as environment variables and never committed.

## Reliability

- Auto-waiting locators
- Role and accessible-name locators
- Explicit project base URLs
- Global health check
- Parallel workers
- Traces and artifacts on failure
- Retries limited to CI
- Unique test data

## Reporting

HTML reports provide human-readable local output. Allure provides structured CI reporting and history.

## CI/CD

Quality runs first. Browser tests execute in a matrix. Scheduled and pull-request runs should use smoke tests for fast feedback and broader suites for nightly validation.
