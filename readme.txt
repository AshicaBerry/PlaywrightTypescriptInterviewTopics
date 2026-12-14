Playwright TypeScript Senior Automation Framework
=================================================

This repository is a complete, local, deterministic Playwright TypeScript framework
for interview demonstrations and senior automation preparation.

Capabilities
------------
- Formal Page Object Model
- Typed custom fixtures and API fixture
- UI, API, smoke, integration, accessibility, utility, and visual comparison tests
- Local open-source-style demo application
- Generated test data with Faker
- Zod environment configuration
- Parallel execution, retries, traces, screenshots, video, HTML and Allure reports
- Chromium, Firefox, and WebKit projects
- GitHub Actions browser matrix and scheduled runs
- Docker and Docker Compose execution
- ESLint, Prettier, strict TypeScript checks
- Image, JWT, database, customer, and API utilities

Quick Start
-----------
npm install
npx playwright install chromium
npm run ci

Demo
----
npm run demo
Open http://127.0.0.1:4173/login

Valid login:
tomsmith / SuperSecretPassword!

Common Commands
---------------
npm run test:chromium
npm run test:firefox
npm run test:webkit
npm run test:all-browsers
npm run test:smoke
npm run test:regression
npm run test:a11y
npm run quality
npm run report
npm run allure:report

Scenario-Based Test Suites
--------------------------
npm run test:scenario-ui
npm run test:scenario-api
npm run test:scenario-all

The runnable scenario suite contains beginner-to-advanced UI and API spec files under tests/scenario-based/.

Docker
------
docker compose up --build

Environment
-----------
Copy .env.example to a local environment file or set variables in CI:
TEST_ENV=local
BASE_URL=http://127.0.0.1:4173
DEMO_PORT=4173

Architecture
------------
tests/             executable suites
src/pages/         Page Object Model classes
src/support/       actions, checks, fixtures, configuration
src/support/utility/  API, customer, JWT, database, setup helpers
src/testData/      static data and Faker builders
src/utils/         general and image utilities
config/            environment property documentation
cacerts/           external certificate location; never commit secrets

Interview Positioning
---------------------
This framework demonstrates scalable test architecture, dependency injection,
contract testing, accessibility testing, generated test data, environment
validation, browser strategy, observability, CI/CD integration, and quality gates.

See ARCHITECTURE.md for design decisions.
See INTERVIEW_GUIDE.md for a live demo and behavioral preparation plan.
See INTERVIEW_QUESTIONS.md for installation, theory, troubleshooting, coding scenarios, and frequently asked questions.
See SCENARIO_BASED_INTERVIEW_QUESTIONS.md for the UI/API live-coding index.
See scenarios/ui/ for beginner-to-advanced UI scenarios.
See scenarios/api/ for beginner-to-advanced API scenarios.