# Testing in this stack

This repository meets [`testing.md`](testing.md) with Vitest (rules and contracts), Playwright (journeys) and a Postgres test database for the contracts that read or write data. Pages are tested in the browser through `pnpm dev`; tRPC procedures, route guards and the schema are tested on the server, without a browser. This file says how. `testing.md` says what holds.

## 1. Kinds and runners

| Kind     | Runner                 | File                                                                | Runs                                 |
| -------- | ---------------------- | ------------------------------------------------------------------- | ------------------------------------ |
| Journey  | Playwright             | `src/tests/e2e/<area>.e2e.ts`                                       | `pnpm test:e2e`                      |
| Contract | Vitest, project `unit` | `<file>.spec.ts` next to the router, guard or handler (no database) | `pnpm test`                          |
| Contract | Vitest, project `db`   | `<file>.db.spec.ts` next to the router or schema (test database)    | `pnpm test:e2e`, before the journeys |
| Rule     | Vitest, project `unit` | `<file>.spec.ts` next to the source                                 | `pnpm test`                          |

A spec file never takes a name that Next.js routes (`page`, `layout`, `route`), so `next build` never picks it up.

A contract of the production server itself is `<file>.start.spec.ts`, in the Vitest project `start`: `pnpm test:start` runs it against the last `pnpm build`, with `next start` on a free port. There are two: `src/instrumentation.start.spec.ts` (the start of the server) and `src/securityHeaders.start.spec.ts` (the headers of `next.config.ts` on a page, an API route and a static file). They start it with `src/tests/fixtures/nextStart.ts`.

## 2. How each rule is met

| Rule       | Mechanism                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clock      | Vitest: `vitest.setup.ts` fakes only `Date`, from `NOW`, ticking (`shouldAdvanceTime`), and applies it again in `beforeEach`. Playwright: the app fixture calls `context.clock.setSystemTime(NOW)` before the first load, so the page clock starts at `NOW` and keeps ticking. The dev server's own clock is real.                                                                                                                                                                                             |
| Time zone  | `TIME_ZONE` from `src/tests/fixtures/clock.ts`: `process.env.TZ` in `vitest.setup.ts`, `timezoneId` in `playwright.config.ts`, and `webServer.env.TZ` for the dev server.                                                                                                                                                                                                                                                                                                                                      |
| Network    | Journeys: the app fixture aborts, on the browser context, every request to an origin but the app (this also covers requests the MSW service worker passes on), and the mock worker answers 501 to any unmocked API call. Contracts: `unit` has no database (touching `ctx.db` throws); `db` reaches only its own test database.                                                                                                                                                                                |
| Storage    | `db` project: `src/tests/global-setup.ts` creates `<DB_NAME>_test_<random>`, runs `prisma migrate deploy` on it and drops it at the end; `src/tests/setup-db.ts` truncates every table before each file. Journeys: `src/tests/e2e/global-setup.ts` creates and migrates `<DB_NAME>_e2e` for the run, the app under test runs on it, and it is dropped at the end; each test makes its own user, so tests share no rows. Browser: Playwright gives each test a new context, so storage starts empty.            |
| API errors | `app.failWith({ method, path, status, code })` in the test app: the mock of the external API answers that call with the error from the next page load on, and the console error the browser logs for it is let through.                                                                                                                                                                                                                                                                                        |
| Session    | Real sessions come from Better Auth's own test helpers (the `testUtils` plugin), never from a hand-signed cookie: `buildTestAuth()` builds the app's auth options with them, on an in-memory database (rules, proxy) or a Prisma one (`db` contracts, journeys), and `signIn(auth)` saves a user and returns its session, `Cookie` header and browser cookies. tRPC contracts that don't go through a cookie pass `buildSession()` to `buildContext()`. Journeys sign in with the `authenticatedPage` fixture. |
| Retries    | Playwright `retries: 0` and `forbidOnly`. Vitest keeps its default, 0. The app's own retry policy is tested by counting requests on faked timers (`src/tests/fixtures/retry.ts`).                                                                                                                                                                                                                                                                                                                              |
| Parallel   | Playwright `fullyParallel` (one worker in CI). Vitest `unit` runs files in parallel; `db` sets `fileParallelism: false`, so files that share the database run one at a time.                                                                                                                                                                                                                                                                                                                                   |

## 3. The test app

`src/tests/e2e/app.ts` exports `test` and `expect`; every journey imports them from there, never from `@playwright/test`. Its `app` fixture is automatic. It:

- starts the page clock at `NOW`, ticking;
- aborts requests to any origin but the app;
- fails the test on a console error or an uncaught exception, except the ones a forced failure causes and the ones the journey expects.

It gives the journey four helpers:

- `app.failWith(failure)` makes the mock of an external API answer a call with an error from the next page load on; `path` is what follows `NEXT_PUBLIC_API_URL`. It leaves the failure in `localStorage` (`src/mocks/failures.ts`), and `src/mocks/browser.ts` turns it into an MSW handler that wins over the regular ones.
- `app.expectError(pattern)` lets through the console errors the journey provokes on purpose.
- `app.mocksReady()` waits until the MSW worker answers (`MockWorker` marks `<html data-mock-worker="ready">`). Calls made through `http` already wait for it; call it after a page load, before relying on a mock in any other way.
- `app.joinGitHub()` makes GitHub's authorize page offer an "Authorize" link, which signs in a new made-up user, and returns their e-mail.

And three fixtures for signed-in journeys:

- `authenticatedPage`: the page, signed in as a new made-up user with a real session in the journeys' database.
- `signedInUser`: that user (`id`, `email`, `name`), to assert on what the page shows.
- `testAuth` (one per worker): the app's Better Auth options with `testUtils`, on the journeys' database, for a journey that changes the session or the user itself.

The app under test runs with `E2E_SERVER_ENV` from `src/tests/fixtures/e2e.ts` over `.env`: the journeys' database, `NEXT_PUBLIC_API_MOCKING=on`, the test secret (so the fixture's cookies are valid there), `BETTER_AUTH_URL=http://localhost:3000`, a made-up GitHub app, and `NODE_OPTIONS` that load `fakeGitHub.ts` before the server. `reuseExistingServer` is off: stop your own `pnpm dev` before `pnpm test:e2e`, since it runs on the development database.

In `pnpm dev` with mocking on, the worker answers 501 and logs a console error for a call with no handler under `NEXT_PUBLIC_API_URL` or under the app's `/api` (`src/mocks/refuseUnhandledApiCall.ts`), so it reaches no real API. The app's own routes, `/api/auth/` and `/api/trpc/`, pass through. When the app adds a route handler under `/api` that must reach the real server, add its prefix to `OWN_ROUTE` there; otherwise journeys fail on it as an unmocked call.

Fixtures in `src/tests/fixtures/`:

| File            | What it gives                                                                                                                                                                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `clock.ts`      | `NOW` (2026-01-15 12:00 in São Paulo) and `TIME_ZONE` (`America/Sao_Paulo`).                                                                                                                                                                                       |
| `env.ts`        | `SERVER_ENV`, a made-up environment that passes validation, and `buildServerEnv(overrides)`.                                                                                                                                                                       |
| `auth.ts`       | `buildTestAuth(overrides)`: the app's Better Auth options plus `testUtils`, on an empty in-memory database, the test secret and no GitHub app unless overridden; `signIn(auth, user?)`: a saved user and a real session (`headers`, `cookies`, `user`, `session`). |
| `session.ts`    | `buildSession(user)` (a session as Better Auth returns it) and `buildContext(session, db?)` (without `db`, any use of the database throws).                                                                                                                        |
| `e2e.ts`        | `APP_URL`, `E2E_DB_NAME` and `E2E_SERVER_ENV`, the environment of the app under test.                                                                                                                                                                              |
| `fakeGitHub.ts` | GitHub's side of an OAuth sign-in for the app under test: it answers the server's calls for the token, the profile and the e-mails. Node loads it by itself, so it imports nothing through `@/`.                                                                   |
| `retry.ts`      | `settle(call)`, which runs a retried call to its end on faked timers, and `gapsOf(times)`, the waits between requests.                                                                                                                                             |
| `db.ts`         | `buildDb()`, a client for the run's test database, and `clearDb()`, which empties every table.                                                                                                                                                                     |
| `trpc.ts`       | `callOverHttp({ router, path, input, headers?, auth?, db? })`: a query through the same fetch adapter and `buildCreateContext` as `/api/trpc`, with the session read from the `headers` cookie by `auth`; returns `{ status, data, error }`.                       |

The files in `src/tests/` read `process.env` directly. The one-config-module rule of `standards.md` is for the app's code: these helpers build the environment of the processes under test, and read the `DB_*` variables to create and drop test databases.

## 4. Commands and CI

| Command              | Runs here                                                                                                                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm test`          | `vitest run --project unit`: rules and contracts without a database                                                                                                                                                                                                                              |
| `pnpm test:coverage` | The same, with a coverage report                                                                                                                                                                                                                                                                 |
| `pnpm test:start`    | `vitest run --project start`: the built server, so run `pnpm build` first                                                                                                                                                                                                                        |
| `pnpm test:e2e`      | `vitest run --project db`, then `playwright test` against a `pnpm dev` it starts on `<DB_NAME>_e2e`. Needs Postgres: run `pnpm db:up` first, and stop your own `pnpm dev`                                                                                                                        |
| `pnpm check`         | `pnpm standards` (the shared files match `standards/manifest.json`), `pnpm lint` (Biome and ESLint), `pnpm type-check` and `pnpm test`; the pre-push hook. Lint and type-check run `pnpm typegen` (`next typegen`) first, so the route types (`LayoutProps`, `PageProps`) exist on a fresh clone |

CI has two jobs. Installing generates the Prisma client (`postinstall`). `ci` runs `pnpm standards`, then runs type-check, lint, `pnpm test`, the build and `pnpm test:start`. It has no `.env` and no secrets: installing and building need neither. `e2e` starts a Postgres service, installs Chromium and runs `pnpm test:e2e`: each global setup (Vitest's, then Playwright's) creates its test database, applies the migrations and drops the database at the end. A failed run uploads the Playwright report.

## 5. Enforcement

- **Size:** `max-lines` in `standards/eslint.tests.mjs`, 200 lines without blank lines and comments. The files that were longer are listed in `eslint.config.mjs`, a list that only shrinks.
- **ESLint on `src/**/*.spec.{ts,tsx}`** (`@vitest/eslint-plugin`): `consistent-test-it` (`test`, never `it`), `valid-title` with the banned words, `prefer-lowercase-title`, `no-focused-tests`, `no-disabled-tests`, `no-conditional-in-test`, `no-conditional-expect`, `expect-expect`.
- **ESLint on `src/tests/e2e/**/*.ts`** (`eslint-plugin-playwright`): the same title rules, `no-focused-test`, `no-skipped-test`, `no-conditional-in-test`, `no-wait-for-timeout`, `expect-expect`.
- **Both:** `eslint-comments/require-description`, so a skipped test carries its reason in the disable comment; `no-restricted-syntax` rejects a `try` inside `test`, `test.each(...)` and `test.concurrent`; `no-restricted-globals`, `no-restricted-properties` (`window.` and `globalThis.`) and `no-restricted-imports` reject `setTimeout`, `setInterval` and `timers/promises`. In Playwright files `no-skipped-test` has `allowConditional: false, disallowFixme: true`, so any skip or fixme needs an eslint-disable comment with a reason.
- **Vitest:** `environment: "node"`, no globals (the default), project `unit` includes `src/**/*.spec.{ts,tsx}` (and `*.spec.ts` at the root) and leaves out `*.db.spec.ts` and `*.start.spec.ts`, project `start` includes only `src/**/*.start.spec.ts`, project `db` includes only `src/**/*.db.spec.ts`, `fileParallelism: false` in `db`, and `retry` at its default, 0.
- **Playwright:** `testMatch` is a regex on the whole path, `/src\/tests\/e2e\/[^/]+\.e2e\.ts$/`, so nested files are not picked up (a string pattern matches the basename); `forbidOnly: true`, `retries: 0`, `timezoneId` and `webServer.env.TZ` set to `TIME_ZONE`.

## 6. Not in place yet

- GitHub is faked in journeys (`fakeGitHub.ts`), so a change in GitHub's own answers isn't caught.
- The dev server's clock is real in journeys; only the browser clock starts at `NOW`.
