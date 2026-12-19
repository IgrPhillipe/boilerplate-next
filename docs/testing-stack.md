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

## 2. Sensitive modules

These paths are on the sensitive list and keep 90% line and branch coverage, per file (`SENSITIVE_MODULES` in `vitest.config.ts`):

| Path                                        | Why                                                              |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `src/config/*.ts`                           | Validation of environment variables, secrets never in the client |
| `src/server/trpc/index.ts`                  | `protectedProcedure` and the error format                        |
| `src/proxy.ts`                              | The guard that sends visitors from `/dashboard` to sign-in       |
| `src/features/shared/schemas/primitives.ts` | Input validation: CPF, CNPJ, e-mail, phone, CEP, numbers         |
| `src/features/shared/utils/**/*.ts`         | Brazilian document numbers, money, dates and masks               |

An app adds the rules of its own domain here and to `SENSITIVE_MODULES`.

## 3. How each rule is met

| Rule       | Mechanism                                                                                                                                                                                                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clock      | Vitest: `vitest.setup.ts` fakes only `Date`, from `NOW`, ticking (`shouldAdvanceTime`), and applies it again in `beforeEach`. Playwright: the app fixture calls `context.clock.setSystemTime(NOW)` before the first load, so the page clock starts at `NOW` and keeps ticking. The dev server's own clock is real.        |
| Time zone  | `TIME_ZONE` from `src/tests/fixtures/clock.ts`: `process.env.TZ` in `vitest.setup.ts`, `timezoneId` in `playwright.config.ts`, and `webServer.env.TZ` for the dev server.                                                                                                                                                 |
| Network    | Journeys: the app fixture aborts, on the browser context, every request to an origin but the app (this also covers requests the MSW service worker passes on), and the mock worker fails any unmocked `/api` call. Contracts: `unit` has no database (touching `ctx.db` throws); `db` reaches only its own test database. |
| Storage    | `db` project: `src/tests/global-setup.ts` creates `<DB_NAME>_test_<random>`, runs `prisma migrate deploy` on it and drops it at the end; `src/tests/setup-db.ts` truncates every table before each file. Browser: Playwright gives each test a new context, so storage starts empty.                                      |
| API errors | `app.failWith({ method, path, status, code })` in the test app: the mock API answers that call with the error from the next page load on, and the console error the browser logs for it is let through.                                                                                                                   |
| Session    | Contracts build the session with `buildSession()` and pass it to `buildContext()`; the guard is tested with a signed cookie from `buildSessionCookie()`. Signed-in journeys arrive with Better Auth, which replaces Auth.js.                                                                                              |
| Retries    | Playwright `retries: 0` and `forbidOnly`. Vitest keeps its default, 0.                                                                                                                                                                                                                                                    |
| Parallel   | Playwright `fullyParallel` (one worker in CI). Vitest `unit` runs files in parallel; `db` sets `fileParallelism: false`, so files that share the database run one at a time.                                                                                                                                              |
| Coverage   | `coverage.thresholds` in `vitest.config.ts`: 90 lines and 90 branches, `perFile: true`, for each path in section 2. `pnpm test:coverage` fails below them.                                                                                                                                                                |

## 4. The test app

`src/tests/e2e/app.ts` exports `test` and `expect`; every journey imports them from there, never from `@playwright/test`. Its `app` fixture is automatic. It:

- starts the page clock at `NOW`, ticking;
- aborts requests to any origin but the app;
- fails the test on a console error or an uncaught exception, except the ones a forced failure causes.

It gives the journey two helpers:

- `app.failWith(failure)` makes the mock API answer a call with an error from the next page load on. It leaves the failure in `localStorage` (`src/mocks/failures.ts`), and `src/mocks/browser.ts` turns it into an MSW handler that wins over the regular ones.
- `app.mocksReady()` waits until the MSW worker answers (`MockWorker` marks `<html data-mock-worker="ready">`). Call it after a page load, before relying on a mock.

In `pnpm dev`, `MockWorker` (`src/providers/MockProvider/MockWorker.tsx`) errors on every unmocked `/api` path except `/api/auth/` and `/api/trpc/`. When the app adds a route handler under `/api` that must reach the real server, add its prefix to the `UNMOCKED_API` allow-list there; otherwise journeys fail on it as an unmocked call.

Fixtures in `src/tests/fixtures/`:

| File         | What it gives                                                                                                                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clock.ts`   | `NOW` (2026-01-15 12:00 in São Paulo) and `TIME_ZONE` (`America/Sao_Paulo`).                                                                                                                                   |
| `env.ts`     | `SERVER_ENV`, a made-up environment that passes validation, and `buildServerEnv(overrides)`.                                                                                                                   |
| `session.ts` | `buildSession(user)`, `buildContext(session, db?)` (without `db`, any use of the database throws) and `buildSessionCookie({ userId, secret, maxAge })` (`maxAge` in seconds, negative for an expired session). |
| `db.ts`      | `buildDb()`, a client for the run's test database, and `clearDb()`, which empties every table.                                                                                                                 |
| `trpc.ts`    | `callOverHttp({ router, path, input, session })`: a query through the same fetch adapter as `/api/trpc`; returns `{ status, data, error }`.                                                                    |

## 5. Templates

Journey:

```ts
// src/tests/e2e/auth.e2e.ts
import { expect, test } from "@/tests/e2e/app";

test.describe("Auth", () => {
	test("a visitor is sent to sign-in when opening a protected page", async ({
		page,
	}) => {
		await page.goto("/dashboard");

		await expect(page).toHaveURL(/\/sign-in$/);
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
} from "@server/trpc";
import { describe, expect, test } from "vitest";

import { buildContext, buildSession } from "@/tests/fixtures/session";

const router = createTRPCRouter({
	whoAmI: protectedProcedure.query(({ ctx }) => ctx.session.user?.id),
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

Route table. There is no tRPC procedure, server action or user-changing screen yet: `src/server/trpc/routers/app.ts` is empty. A new one adds a row in the same PR.

| Route                                     | Allowed case                                                | Denied case                                                                    | Test                                                | Status                                            |
| ----------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------- | ------------------------------------------------- |
| `/dashboard` (guard, `proxy.ts`)          | A signed-in user passes through                             | A visitor, or a cookie signed with another secret, is redirected to `/sign-in` | `src/proxy.spec.ts`, `auth.e2e.ts`                  | Done                                              |
| `/`, `/sign-in`, `/sign-up`               | A visitor opens the page                                    | -                                                                              | `routes.e2e.ts`, `proxy.spec.ts`                    | Done                                              |
| `GET /api/auth/session`                   | Answers `null` when no one is signed in                     | -                                                                              | `auth.e2e.ts`                                       | Partly: no signed-in case until Better Auth       |
| `/api/trpc/[trpc]` (`protectedProcedure`) | The call runs with the session user, and reads the database | UNAUTHORIZED without a session, before the database is read                    | `src/server/trpc/index.spec.ts`, `index.db.spec.ts` | Done, on test procedures: the app router is empty |

Journey map:

| Journey                                                    | Test            | Status                                    |
| ---------------------------------------------------------- | --------------- | ----------------------------------------- |
| A visitor is sent to sign-in when opening a protected page | `auth.e2e.ts`   | Done                                      |
| A visitor can start GitHub sign-in from the sign-in page   | `auth.e2e.ts`   | Partly: the button, not the OAuth sign-in |
| The session is empty when no one is signed in              | `auth.e2e.ts`   | Done                                      |
| Every public route opens without a console error           | `routes.e2e.ts` | Done                                      |
| A signed-in user opens a protected page                    | -               | To do: arrives with Better Auth           |

## 7. Commands and CI

| Command              | Runs here                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| `pnpm test`          | `vitest run --project unit`: rules and contracts without a database                                          |
| `pnpm test:coverage` | The same, with the thresholds of section 2                                                                   |
| `pnpm test:e2e`      | `vitest run --project db`, then `playwright test` against `pnpm dev`. Needs Postgres: run `pnpm db:up` first |
| `pnpm check`         | `pnpm lint` (Biome and ESLint), `pnpm type-check` and `pnpm test`; the pre-push hook                         |

CI has two jobs. `ci` runs type-check, lint, `pnpm test:coverage` and the build. `e2e` starts a Postgres service, installs Chromium and runs `pnpm test:e2e`: the global setup creates the test database, applies the migrations and drops the database at the end. A failed run uploads the Playwright report.

## 8. Enforcement

- **ESLint on `src/**/*.spec.{ts,tsx}`** (`@vitest/eslint-plugin`): `consistent-test-it` (`test`, never `it`), `valid-title` with the banned words, `prefer-lowercase-title`, `no-focused-tests`, `no-disabled-tests`, `no-conditional-in-test`, `no-conditional-expect`, `expect-expect`.
- **ESLint on `src/tests/e2e/**/*.ts`** (`eslint-plugin-playwright`): the same title rules, `no-focused-test`, `no-skipped-test`, `no-conditional-in-test`, `no-wait-for-timeout`, `expect-expect`.
- **Both:** `eslint-comments/require-description`, so a skipped test carries its reason in the disable comment; `no-restricted-syntax` rejects a `try` inside `test`, `test.each(...)` and `test.concurrent`; `no-restricted-globals`, `no-restricted-properties` (`window.` and `globalThis.`) and `no-restricted-imports` reject `setTimeout`, `setInterval` and `timers/promises`. In Playwright files `no-skipped-test` has `allowConditional: false, disallowFixme: true`, so any skip or fixme needs an eslint-disable comment with a reason.
- **Vitest:** `environment: "node"`, no globals (the default), project `unit` includes `src/**/*.spec.{ts,tsx}` and leaves out `*.db.spec.ts`, project `db` includes only `src/**/*.db.spec.ts`, `fileParallelism: false` in `db`, and `retry` at its default, 0. `coverage.thresholds` hold the section 2 paths at 90, per file.
- **Playwright:** `testMatch` is a regex on the whole path, `/src\/tests\/e2e\/[^/]+\.e2e\.ts$/`, so nested files are not picked up (a string pattern matches the basename); `forbidOnly: true`, `retries: 0`, `timezoneId` and `webServer.env.TZ` set to `TIME_ZONE`.

## 9. Not in place yet

- No signed-in journey and no OAuth sign-in test. Auth.js is replaced by Better Auth, and the session fixture for journeys arrives with it.
- No journey uses `app.failWith` yet, because no screen calls the API. The helper was proved with a throwaway journey.
- No procedure in the app router and no server action: the contracts run on test procedures.
- The dev server's clock is real in journeys; only the browser clock starts at `NOW`.
- The MSW worker starts after the first render, so a page that calls the API on mount can race it. Journeys call `app.mocksReady()` first; gate the first render on the worker when such a screen arrives.
- `src/lib/http.ts` (the retry policy) and the session callback in `src/server/auth/config.ts` are not on the sensitive list yet.
