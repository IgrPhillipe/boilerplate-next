# Testing in this stack

This repository meets [`testing.md`](testing.md) with Vitest (rules and contracts), Playwright (journeys) and a Postgres test database for the contracts that read or write data. Pages are tested in the browser through `pnpm dev`; tRPC procedures, route guards and the schema are tested on the server, without a browser. This file says how. `testing.md` says what holds.

## 1. Kinds and runners

| Kind     | Runner                 | File                                                                | Runs                                 |
| -------- | ---------------------- | ------------------------------------------------------------------- | ------------------------------------ |
| Journey  | Playwright             | `src/tests/e2e/<area>.e2e.ts`                                       | `pnpm test:e2e`                      |
| Contract | Vitest, project `unit` | `<file>.spec.ts` next to the router, guard or handler (no database) | `pnpm test`                          |
| Contract | Vitest, project `db`   | `<file>.db.spec.ts` next to the router or schema (test database)    | `pnpm test:e2e`, before the journeys |
| Rule     | Vitest, project `unit` | `<file>.spec.ts` next to the source                                 | `pnpm test`                          |

There is no Content kind: the app ships no catalogs or seed data. A spec file never takes a name that Next.js routes (`page`, `layout`, `route`), so `next build` never picks it up.

A contract of the production server itself is `<file>.start.spec.ts`, in the Vitest project `start`: `pnpm test:start` runs it against the last `pnpm build`, with `next start` on a free port. There are two: `src/instrumentation.start.spec.ts` (the start of the server) and `src/securityHeaders.start.spec.ts` (the headers of `next.config.ts` on a page, an API route and a static file). They start it with `src/tests/fixtures/nextStart.ts`.

## 2. Sensitive modules

These paths are on the sensitive list and keep 90% line and branch coverage, per file (`SENSITIVE_MODULES` in `vitest.config.ts`):

| Path                                             | Why                                                                                                              |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `src/config/*.ts`                                | Validation of environment variables, secrets never in the client                                                 |
| `src/server/auth/config.ts`                      | Better Auth options: session lifetime, cookie signing, providers                                                 |
| `src/server/auth/session.ts`, `index.ts`         | `requireSession()` and `getSession()`, and the instance they are built on                                        |
| `src/server/auth/flows.ts`                       | The sign-in and sign-out flows behind the server actions: GitHub only when configured, sign-out ends the session |
| `src/server/auth/callbackUrl.ts`                 | Where signing in may lead: only a page of this app                                                               |
| `src/server/trpc/context.ts`                     | The session every tRPC call runs with, read from the request's cookie                                            |
| `src/server/trpc/index.ts`, `causeChain.ts`      | `protectedProcedure` and the error format, which keeps internal messages from the client                         |
| `src/server/trpc/logTrpcError.ts`                | What the server logs of a failed call: no message, input or secret                                               |
| `src/server/trpc/routers/userRouter.ts`          | Which fields of which user a client gets                                                                         |
| `src/lib/retry.ts`                               | What is retried, how often and after how long                                                                    |
| `src/lib/http.ts`, `trpcLink.ts`                 | The same for external APIs, and the failures of the tRPC transport                                               |
| `src/lib/leaveSession.ts`, `reloadWhenThawed.ts` | Signing out leaves none of the user's data in the tab                                                            |
| `src/mocks/refuseUnhandledApiCall.ts`            | Platform trap: with mocks on, no call to `NEXT_PUBLIC_API_URL` or to the app's `/api` reaches a real API         |
| `src/lib/trpcUrl.ts`                             | Where the client sends its calls on the server                                                                   |
| `src/proxy.ts`                                   | The guard that sends visitors without a session cookie from `/dashboard` to sign-in, with the way back           |
| `src/features/shared/schemas/primitives.ts`      | Input validation: CPF, CNPJ, e-mail, phone, CEP, numbers                                                         |
| `src/features/shared/utils/**/*.ts`              | Brazilian document numbers, money, dates and masks                                                               |

An app adds the rules of its own domain here and to `SENSITIVE_MODULES`.

## 3. How each rule is met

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
| Coverage   | `coverage.thresholds` in `vitest.config.ts`: 90 lines and 90 branches, `perFile: true`, for each path in section 2. `pnpm test:coverage` fails below them.                                                                                                                                                                                                                                                                                                                                                     |

## 4. The test app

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

## 5. Templates

Journey:

```ts
// src/tests/e2e/auth.e2e.ts
import { expect, test } from "@/tests/e2e/app";

test.describe("Auth", () => {
	test("a visitor is sent to sign-in when opening a protected page", async ({
		page,
	}) => {
		await page.goto("/dashboard?tab=2");

		await expect(page).toHaveURL("/sign-in?callbackUrl=%2Fdashboard%3Ftab%3D2");
	});
});
```

Contract without a database:

```ts
// src/server/trpc/index.spec.ts
import {
	createCallerFactory,
	createTRPCRouter,
	protectedProcedure,
} from "@/server/trpc";
import { describe, expect, test } from "vitest";

import { buildContext, buildSession } from "@/tests/fixtures/session";

const router = createTRPCRouter({
	whoAmI: protectedProcedure.query(({ ctx }) => ctx.session.user.id),
});
const createCaller = createCallerFactory(router);

describe("protectedProcedure", () => {
	test("the call is refused as UNAUTHORIZED when there is no session", async () => {
		const caller = createCaller(buildContext(null));

		const call = caller.whoAmI();

		await expect(call).rejects.toMatchObject({ code: "UNAUTHORIZED" });
	});

	test("the call runs with the session user when there is a session", async () => {
		const caller = createCaller(buildContext(buildSession({ id: "user-7" })));

		const userId = await caller.whoAmI();

		expect(userId).toBe("user-7");
	});
});
```

Contract with the test database:

```ts
// src/server/db/schema.db.spec.ts
import { afterAll, describe, expect, test } from "vitest";

import { buildDb } from "@/tests/fixtures/db";

const db = buildDb();
afterAll(() => db.$disconnect());

describe("User", () => {
	test("saving a second user with the same email is refused", async () => {
		await db.user.create({ data: { email: "ana@example.test" } });

		const saving = db.user.create({ data: { email: "ana@example.test" } });

		await expect(saving).rejects.toMatchObject({ code: "P2002" });
	});
});
```

Rule:

```ts
// src/features/shared/utils/regex/cpfRegexp.spec.ts
import { describe, expect, test } from "vitest";

import { isValidCPF } from "./cpfRegexp";

describe("isValidCPF", () => {
	test("a CPF that repeats one digit is invalid", () => {
		const valid = isValidCPF("111.111.111-11");

		expect(valid).toBe(false);
	});
});
```

## 6. Route table and journey map

Route table. A new route, procedure or action adds a row in the same PR.

| Route                                                         | Allowed case                                                                                              | Denied case                                                                                                                                                                                   | Test                                                                                                     | Status |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------ |
| `/dashboard` (guard, `proxy.ts`)                              | A request with a session cookie passes through                                                            | A visitor without a session cookie is redirected to `/sign-in` with the way back, on `/dashboard` and below it, not on `/dashboardx`                                                          | `src/proxy.spec.ts`, `auth.e2e.ts`                                                                       | Done   |
| `/dashboard` (layout and page, `requireSession`)              | A signed-in user sees their e-mail                                                                        | A cookie whose user no longer exists, or a forged cookie, is redirected to `/sign-in`, with the way back and none of the page; every page the proxy's matcher covers calls `requireSession()` | `auth.e2e.ts`, `src/server/auth/session.spec.ts`, `src/app/protected-pages.spec.ts`                      | Done   |
| Session (`buildAuthOptions`)                                  | A session cookie resolves to its user, from memory and from the database                                  | No cookie, a cookie signed with another secret, a session over 7 days old, a deleted user, or after sign-out: no session                                                                      | `src/server/auth/config.spec.ts`, `config.db.spec.ts`                                                    | Done   |
| `/`, `/sign-in`                                               | A visitor opens the page                                                                                  | -                                                                                                                                                                                             | `routes.e2e.ts`, `proxy.spec.ts`                                                                         | Done   |
| `signInWithGitHub` (action)                                   | Sends the visitor to GitHub's authorize page with the app's callback, and back to the page they asked for | Without GitHub keys: the button is hidden, and the action sends the visitor back to `/sign-in`. A `callbackUrl` that isn't a page of the app leads to `/`                                     | `auth.e2e.ts`, `src/server/auth/callbackUrl.spec.ts`, `flows.spec.ts`, `config.spec.ts`, `index.spec.ts` | Done   |
| `signOut` (action, for a page without JavaScript)             | Ends the session and goes to `/sign-in`                                                                   | -                                                                                                                                                                                             | `auth.e2e.ts`, `src/server/auth/flows.spec.ts`                                                           | Done   |
| `POST /api/auth/sign-out` (`leaveSession`)                    | Ends the session, clears the query cache and loads `/sign-in`                                             | When the session doesn't end, nothing is cleared and the error screen shows                                                                                                                   | `auth.e2e.ts`, `errors.e2e.ts`, `src/lib/leaveSession.spec.ts`                                           | Done   |
| `POST /api/auth/sign-in/social`                               | -                                                                                                         | 403 when its `callbackURL` is on another site                                                                                                                                                 | `auth.e2e.ts`                                                                                            | Done   |
| `GET /api/auth/get-session`                                   | Names the signed-in user                                                                                  | Answers `null` when no one is signed in                                                                                                                                                       | `auth.e2e.ts`                                                                                            | Done   |
| `/api/trpc/[trpc]` (`protectedProcedure`, `createContext`)    | The call runs as the user of the session cookie, and reads the database                                   | UNAUTHORIZED without a session, with a cookie signed with another secret, and when the cookie's user was deleted                                                                              | `src/server/trpc/index.spec.ts`, `index.db.spec.ts`, `src/app/api/trpc/[trpc]/handler.spec.ts`           | Done   |
| `user.me` (procedure, and `/dashboard` through `getCaller()`) | The signed-in user gets their own id, name, e-mail and image, and no other field                          | UNAUTHORIZED without a session; it takes no input, so no other user can be asked for                                                                                                          | `src/server/trpc/routers/userRouter.spec.ts`, `auth.e2e.ts`                                              | Done   |

Start of the production server (`register()`, `src/instrumentation.ts`): it starts and renders `/sign-in` on a complete environment, and exits with 1, naming the variables and printing no value, on an invalid one. Tests: `src/instrumentation.start.spec.ts`, `src/instrumentation.spec.ts`.

Response headers (`next.config.ts`): every response of the built server carries the security headers and no `X-Powered-By`, and `Strict-Transport-Security` is left out of development. Tests: `src/securityHeaders.start.spec.ts`, `next.config.spec.ts`.

Screens for what went wrong: `src/app/not-found.tsx` answers an unknown address, and `src/app/error.tsx` a page that throws. Neither shows the error's message or stack. Tests: `errors.e2e.ts`, `src/app/error-screen.spec.tsx`.

Migrations that rewrite data: `src/server/db/migrations.db.spec.ts` rebuilds the database as the migration before it left it, in a schema of its own, runs the migration and reads the rows back. It covers `20261219120000_better_auth`, which turns Auth.js data into Better Auth's (verified e-mails, GitHub links); a later migration that rewrites data adds its tests there.

Journey map:

| Journey                                                                       | Test            | Status                                                                                       |
| ----------------------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------- |
| A visitor is sent to sign-in when opening a protected page                    | `auth.e2e.ts`   | Done                                                                                         |
| A visitor signs in with GitHub and lands on the protected page they asked for | `auth.e2e.ts`   | Done: GitHub itself is faked                                                                 |
| A visitor whose `callbackUrl` leads out of the app lands on `/`               | `auth.e2e.ts`   | Done                                                                                         |
| The session is empty when no one is signed in                                 | `auth.e2e.ts`   | Done                                                                                         |
| Every public route opens without a console error                              | `routes.e2e.ts` | Done                                                                                         |
| A signed-in user opens a protected page                                       | `auth.e2e.ts`   | Done                                                                                         |
| A signed-in user signs out, and going back shows nothing of them              | `auth.e2e.ts`   | Done: Playwright turns off the browser's frozen pages, so a journey fires their event itself |
| An unknown address shows the not-found screen, with status 404                | `errors.e2e.ts` | Done                                                                                         |
| A page that throws shows the error screen, and trying again recovers          | `errors.e2e.ts` | Done: a sign-out answered 500 by the journey throws, so the app holds no test code           |
| A journey forces an error on a call to an external API                        | `mocks.e2e.ts`  | Done: no screen calls one yet, so the page calls it itself                                   |

## 7. Commands and CI

| Command              | Runs here                                                                                                                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm test`          | `vitest run --project unit`: rules and contracts without a database                                                                                                                                                                                                                              |
| `pnpm test:coverage` | The same, with the thresholds of section 2                                                                                                                                                                                                                                                       |
| `pnpm test:start`    | `vitest run --project start`: the built server, so run `pnpm build` first                                                                                                                                                                                                                        |
| `pnpm test:e2e`      | `vitest run --project db`, then `playwright test` against a `pnpm dev` it starts on `<DB_NAME>_e2e`. Needs Postgres: run `pnpm db:up` first, and stop your own `pnpm dev`                                                                                                                        |
| `pnpm check`         | `pnpm standards` (the shared files match `standards/manifest.json`), `pnpm lint` (Biome and ESLint), `pnpm type-check` and `pnpm test`; the pre-push hook. Lint and type-check run `pnpm typegen` (`next typegen`) first, so the route types (`LayoutProps`, `PageProps`) exist on a fresh clone |

CI has two jobs. Installing generates the Prisma client (`postinstall`). `ci` runs `pnpm standards`, then runs type-check, lint, `pnpm test:coverage`, the build and `pnpm test:start`. It has no `.env` and no secrets: installing and building need neither. `e2e` starts a Postgres service, installs Chromium and runs `pnpm test:e2e`: each global setup (Vitest's, then Playwright's) creates its test database, applies the migrations and drops the database at the end. A failed run uploads the Playwright report.

## 8. Enforcement

- **ESLint on `src/**/*.spec.{ts,tsx}`** (`@vitest/eslint-plugin`): `consistent-test-it` (`test`, never `it`), `valid-title` with the banned words, `prefer-lowercase-title`, `no-focused-tests`, `no-disabled-tests`, `no-conditional-in-test`, `no-conditional-expect`, `expect-expect`.
- **ESLint on `src/tests/e2e/**/*.ts`** (`eslint-plugin-playwright`): the same title rules, `no-focused-test`, `no-skipped-test`, `no-conditional-in-test`, `no-wait-for-timeout`, `expect-expect`.
- **Both:** `eslint-comments/require-description`, so a skipped test carries its reason in the disable comment; `no-restricted-syntax` rejects a `try` inside `test`, `test.each(...)` and `test.concurrent`; `no-restricted-globals`, `no-restricted-properties` (`window.` and `globalThis.`) and `no-restricted-imports` reject `setTimeout`, `setInterval` and `timers/promises`. In Playwright files `no-skipped-test` has `allowConditional: false, disallowFixme: true`, so any skip or fixme needs an eslint-disable comment with a reason.
- **Vitest:** `environment: "node"`, no globals (the default), project `unit` includes `src/**/*.spec.{ts,tsx}` (and `*.spec.ts` at the root) and leaves out `*.db.spec.ts` and `*.start.spec.ts`, project `start` includes only `src/**/*.start.spec.ts`, project `db` includes only `src/**/*.db.spec.ts`, `fileParallelism: false` in `db`, and `retry` at its default, 0. `coverage.thresholds` hold the section 2 paths at 90, per file.
- **Playwright:** `testMatch` is a regex on the whole path, `/src\/tests\/e2e\/[^/]+\.e2e\.ts$/`, so nested files are not picked up (a string pattern matches the basename); `forbidOnly: true`, `retries: 0`, `timezoneId` and `webServer.env.TZ` set to `TIME_ZONE`.

## 9. Not in place yet

- GitHub is faked in journeys (`fakeGitHub.ts`), so a change in GitHub's own answers isn't caught.
- The server actions in `src/server/auth/actions.ts` only wrap the flows of `flows.ts`, which take their headers as a parameter and are tested without a Next.js request; the wrappers themselves run in journeys.
- The dev server's clock is real in journeys; only the browser clock starts at `NOW`.
