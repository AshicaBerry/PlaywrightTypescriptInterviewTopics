# Scenario-Based Playwright Interview Questions

Use these scenario guides for live coding, whiteboard discussions, and behavioral preparation.

## How to answer a scenario

1. Clarify application, environment, browser, and risk.
2. State what evidence is required.
3. Identify setup, action, assertion, and cleanup.
4. Choose stable locators and web-first assertions.
5. Explain parallelism, data isolation, and failure artifacts.
6. Show the smallest maintainable code example.
7. Discuss risks and a production improvement.

## Reading order

1. [UI beginner scenarios](ui/01-beginner.md)
2. [UI intermediate scenarios](ui/02-intermediate.md)
3. [UI advanced scenarios](ui/03-advanced.md)
4. [API beginner scenarios](api/01-beginner.md)
5. [API intermediate scenarios](api/02-intermediate.md)
6. [API advanced scenarios](api/03-advanced.md)

## Local runnable environment

Start the framework demo:

```powershell
npm run demo
```

Open:

- UI: `http://127.0.0.1:4173/login`
- Health: `http://127.0.0.1:4173/api/status`
- Items: `http://127.0.0.1:4173/api/items`

Many examples use Playwright Test APIs and may be adapted to public open-source APIs such as JSONPlaceholder or httpbin for interview practice.
