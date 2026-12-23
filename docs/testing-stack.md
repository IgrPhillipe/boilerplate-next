# Testing in this stack

This repository meets [`testing.md`](testing.md) with Vitest (rules and contracts) and Playwright (journeys). This file says how. `testing.md` says what holds.

## 1. Kinds and runners

| Kind              | Runner     | File                                | Runs            |
| ----------------- | ---------- | ----------------------------------- | --------------- |
| Journey           | Playwright | `src/tests/e2e/<area>.e2e.ts`       | `pnpm test:e2e` |
| Rule and contract | Vitest     | `<file>.spec.ts` next to the source | `pnpm test`     |

A spec file never takes a name that Next.js routes (`page`, `layout`, `route`), so `next build` never picks it up. Specs have no database: what reads or writes data is tested by a journey.

## 2. How each rule is met

| Rule      | Mechanism                                                                                                                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clock     | Vitest: `vitest.setup.ts` fakes only `Date`, from `NOW`, ticking. Playwright: the app fixture sets the page clock to `NOW`. The dev server's own clock is real.            |
| Time zone | `TIME_ZONE` from `src/tests/fixtures/clock.ts`, in `vitest.setup.ts` and `playwright.config.ts` (the browser and the dev server).                                          |
| Network   | Journeys: the app fixture aborts every request to an origin but the app, `fakeGitHub.ts` answers the server's calls to GitHub, and MSW (`src/mocks/`) mocks external APIs. |
| Storage   | `src/tests/e2e/global-setup.ts` creates and migrates `<DB_NAME>_e2e` for the run and drops it at the end. Each test makes its own user, in a new browser context.          |
| Session   | `signIn()` opens a real session with Better Auth's own test helpers (`testUtils`) and the app's auth options, never a hand-signed cookie.                                  |
| Retries   | Playwright `retries: 0` and `forbidOnly`. Vitest keeps its default, 0.                                                                                                     |

## 3. The test app

`src/tests/e2e/app.ts` exports `test` and `expect`; every journey imports them from there, never from `@playwright/test`. Its `app` fixture is automatic: it sets the clock, blocks the network and fails the test on a console error or an uncaught exception. For signed-in journeys there are two more:

- `authenticatedPage`: the page, signed in as a new made-up user.
- `signedInUser`: that user, to assert on what the page shows.

The app under test runs with `E2E_SERVER_ENV` from `src/tests/fixtures/e2e.ts` over `.env`. `reuseExistingServer` is off: stop your own `pnpm dev` before `pnpm test:e2e`, since it runs on the development database.

Fixtures in `src/tests/fixtures/`:

| File            | What it gives                                                                              |
| --------------- | ------------------------------------------------------------------------------------------ |
| `clock.ts`      | `NOW` (2026-01-15 12:00 in São Paulo) and `TIME_ZONE` (`America/Sao_Paulo`)                |
| `env.ts`        | `SERVER_ENV`, a made-up environment that passes validation                                 |
| `auth.ts`       | `signIn()`: a saved user and a real session, in the journeys' database                     |
| `e2e.ts`        | The URL, the database and the environment of the app under test                            |
| `fakeGitHub.ts` | GitHub's side of an OAuth sign-in. Node loads it by itself, so it imports nothing via `@/` |

The files in `src/tests/` read `process.env` directly. The one-config-module rule of `standards.md` is for the app's code.

## 4. Commands and CI

| Command              | Runs here                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test`          | `vitest run`                                                                                                                      |
| `pnpm test:coverage` | The same, with a coverage report                                                                                                  |
| `pnpm test:e2e`      | `playwright test`, against a `pnpm dev` it starts. Run `pnpm db:up` first                                                         |
| `pnpm check`         | `pnpm standards`, `pnpm lint`, `pnpm type-check` and `pnpm test`; the pre-push hook. Lint and type-check run `pnpm typegen` first |

In CI, the `ci` job runs those checks and the build, with no `.env` and no secrets. The `e2e` job starts a Postgres service, checks the schema against the migrations and runs `pnpm test:e2e`. A failed run uploads the Playwright report.

## 5. Enforcement

- **Size:** `max-lines` in `standards/eslint.tests.mjs`, 200 lines without blank lines and comments.
- **ESLint on specs and journeys** (`standards/eslint.tests.mjs`, `standards/eslint.e2e.mjs`): titles, `test` over `it`, no focused, skipped or conditional tests, no fixed waits, no `try` in a test. A disable comment carries its reason.
- **Playwright:** `testMatch` picks up only `src/tests/e2e/<area>.e2e.ts`, not nested files.

## 6. Not in place yet

- GitHub is faked in journeys, so a change in GitHub's own answers isn't caught.
- The dev server's clock is real in journeys; only the browser clock starts at `NOW`.
