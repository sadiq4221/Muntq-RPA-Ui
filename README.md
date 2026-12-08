# MUNTQ RPA UI automation

Playwright + TypeScript end-to-end tests.

| Portal | URL |
| --- | --- |
| User | https://muntqrpa.qbscocloud.net/login |
| Platform (admin) | https://muntqrpa.qbscocloud.net/platform/login |

## Setup

```powershell
npm ci
```

```powershell
npx playwright install chromium
```

```powershell
Copy-Item .env.example .env
```

Then put test account credentials in `.env`. Without them the `user` and `admin` tests are reported as skipped.

## Running

| Command | Runs |
| --- | --- |
| `npm test` | Everything |
| `npm run test:public` | Pages that need no account |
| `npm run test:user` | Signed-in user portal |
| `npm run test:admin` | Signed-in platform portal |
| `npm run test:smoke` | Tests tagged `@smoke` |
| `npm run test:ui` | Interactive mode |
| `npm run report` | Open the last HTML report |

## Layout

```
src/config     environment and credentials
src/pages      page objects
src/fixtures   test fixtures that provide page objects
tests/auth     one-time sign in per portal
tests/public   no account needed
tests/user     start signed in to the user portal
tests/admin    start signed in to the platform portal
```

Every spec in `tests/user` or `tests/admin` needs the `test.skip(...)` line used in `session.spec.ts`.

## CI

`.github/workflows/ui-tests.yml` runs on pushes and pull requests to `main`, nightly, and on demand.
Add repository secrets `USER_EMAIL`, `USER_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
`BASE_URL` is an optional repository variable.

## Safety

The tests run against the live site. They do not create accounts, start trials, choose plans or send reset emails.

The scenario tests (`scenario-builder.spec.ts`, `scenarios.spec.ts`) create their own `QA-AUTO-*` scenarios and delete
them afterwards. `scenarios.spec.ts` also runs them once by hand, which does not count against the plan's run
allowance. They are never published. A run that is interrupted can leave a `QA-AUTO-*` or `Untitled scenario` behind.

The server limits API requests per minute (100 when checked), so `scenarios.spec.ts` sometimes pauses for up to a
minute. Its REST API test also needs `jsonplaceholder.typicode.com` to be reachable.

Reports and traces from signed-in tests can contain session tokens. Use dedicated test accounts and keep the repository private.
