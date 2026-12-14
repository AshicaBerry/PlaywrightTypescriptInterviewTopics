# Interview Demonstration Guide

## 5-Minute Demo

1. Show `package.json` scripts and `playwright.config.ts`.
2. Demonstrate fixture and Page Object architecture.
3. Run `npm run test:smoke`.
4. Run an API suite test.
5. Open the HTML report and show a trace/screenshot capability.
6. Explain CI browser matrix and Docker execution.

## Talking Points

### Playwright vs Selenium

Use Playwright when modern web applications need reliable auto-waiting, browser context isolation, built-in API testing, tracing, and cross-browser support. Selenium remains useful for specific enterprise ecosystems or legacy browser needs.

### Why Page Objects

Page Objects isolate UI implementation details and let tests read like workflows. Keep them small and business-focused. Do not store every assertion inside them.

### Fixture Strategy

Fixtures create and share test resources, such as page objects and API clients, with Playwright-owned setup and teardown. They reduce constructor repetition and improve isolation.

### API and UI Balance

API tests are faster for validation and contracts. UI tests protect critical journeys and user-visible behavior. Do not duplicate all API logic in the UI.

### Accessibility

Automated axe checks catch many structural and semantic defects but do not replace keyboard, screen-reader, contrast, and human usability testing.

### Flakiness

Prefer role locators, web-first assertions, isolated browser contexts, unique data, and API setup. Avoid arbitrary sleeps and global mutable state.

### CI Strategy

Use smoke tests for pull requests, regression suites nightly, matrix runs for supported browsers, retries only for diagnosis, and artifact retention for failure investigation.

### Secrets and Certificates

Use CI secret stores and environment variables. Never commit private keys or certificates. TLS/mTLS integration belongs behind configuration and should not be hard-coded.

### Database Testing

Use controlled test databases or APIs for setup and cleanup. Verify database state only when a database-side behavior is the requirement.

### Visual Testing

Use visual baselines for stable components only. Account for viewport, environment, animations, fonts, locale, and data drift.

## Senior-Level Questions

- How would you introduce this framework into an existing suite?
- How do you determine smoke versus regression coverage?
- How do you prevent CI retries from hiding defects?
- How do you test third-party dependencies safely?
- How do you isolate test data between parallel workers?
- How do you scale reporting across repositories?
- How do you define framework ownership and release quality gates?

## 8-Year Candidate Story

Present decisions and trade-offs: architecture, maintainability, test pyramid, risk-based coverage, observability, developer experience, release gates, team standards, mentoring, and measurable defect prevention.
