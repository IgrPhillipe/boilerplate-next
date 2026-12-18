# Testing

The test standard for this app: pages, tRPC procedures, server actions and server-only code. Test what a user does, end to end. Write unit tests only for the rules where a bug costs money, data or access. Every test has the same layout, title and shape, and lint checks the parts a tool can check.

The same standard applies to the three boilerplates (`boilerplate-nest`, `boilerplate-next` and `boilerplate-vite`): the same sections, names, shape and rules. Only what depends on the stack changes: the runners in section 1, the sensitive list, the coverage map, the commands and the test environment in section 11. A change to the standard goes to the three together.

## 1. Kinds of test

| Kind         | Checks                                                                                                 | Runner     | File                                                   | Runs     |
| ------------ | ------------------------------------------------------------------------------------------------------ | ---------- | ------------------------------------------------------ | -------- |
| **Journey**  | A user flow in the browser, from click to saved result                                                 | Playwright | `src/tests/e2e/<area>.e2e.ts`                          | Every PR |
| **Rule**     | A pure function on the sensitive list (section 2)                                                      | Vitest     | `<file>.spec.ts` next to the source                    | Every PR |
| **Contract** | One tRPC procedure, server action or route handler, called on the server: an allowed and a denied case | Vitest     | `<file>.spec.ts` next to the router, action or handler | Every PR |

A contract test calls the procedure through a tRPC caller (`createCallerFactory`) with a session built by a fixture, or the action or handler as a function. Once it reads or writes data, it runs against a test database that each run creates and drops.

Visual screenshots aren't a kind of test: compare them locally before and after a refactor, and never commit them.

## 2. What gets a rule test

Only these, because a bug in them is invisible on screen or costs the user something:

- **Auth and permissions:** who may read or change what. Every tRPC procedure, server action and route handler that checks a session or a role has an allowed and a denied case.
- **Persistence and migrations:** save, load, recovery from corrupt data, schema and data migrations, export and import.
- **Money or scoring rules:** prices, totals, discounts, taxes, rounding, points and grades.
- **Data sync:** merging two sources, offline queues, ownership of a record.
- **Dates and time zones:** local days, deadlines, countdowns, recurring dates.
- **Input validation:** the schemas at the edge of the app, such as environment variables, request bodies and form input that reaches the server.
- **Platform traps:** code that behaves differently on the server, in the browser or on the edge runtime, such as regex flags or `Intl` data.

Everything else is covered by a journey or isn't tested. Don't write tests for components, hooks, styles, store setters, private helpers or third-party libraries, and no snapshot tests.

## 3. Names

### Files and folders

- Rule and contract: `<file>.spec.ts`, next to the file it tests: `server.ts` and `server.spec.ts`.
- Journey: `src/tests/e2e/<area>.e2e.ts`, one file per area, flat: `auth.e2e.ts`, `routes.e2e.ts`, `checkout.e2e.ts`.
- Fixtures and builders: `src/tests/fixtures/`.
- The app fixture for journeys: `src/tests/e2e/app.ts`.

A spec file never takes a name that Next.js routes, such as `page`, `layout` or `route`, so `next build` never picks it up.

### Titles

`describe` names the unit or the area, exactly as in the code or the app: `describe("parseServerEnv")`, `test.describe("Auth")`.

The test title is one English sentence that says what happens and when. Read together, `describe` and the title make a statement that is true when the test passes:

```
<Area or unit> › <result> when <condition>
```

| ✓                                                                               | ✗                                             |
| ------------------------------------------------------------------------------- | --------------------------------------------- |
| `Auth › a visitor is sent to sign-in when opening a protected page`             | `Auth › redirect test`                        |
| `parseServerEnv › parsing fails when AUTH_SECRET is shorter than 32 characters` | `parseServerEnv › should validate the secret` |
| `protectedProcedure › the call is refused when there is no session`             | `protectedProcedure › 401`                    |
| `Checkout › paying with a saved card ends on the receipt`                       | `Checkout › checkout works`                   |

- Start lowercase, in the present tense. Never "should", "works", "correctly", "properly", "test" or a ticket number.
- Text the user sees stays as on screen, in quotes: `"Sign in with GitHub" is offered when a visitor opens the sign-in page`.
- A parametrized test puts its parameter in the title: `` `parsing fails and names ${name} when it is empty` ``.
- At most about 100 characters. If it doesn't fit, the test checks more than one thing.

## 4. Shape of a test

- **One behavior per test.** Several `expect` calls are fine when they check the same behavior.
- **Arrange, Act, Assert**, as three blocks separated by a blank line, with no comments to label them.
- **No logic in the body:** no `if`, no `try`, no loops except over the expected values. A table of cases uses `test.each` or a loop that creates tests.
- **Check outcomes, not internals:** what the user sees, or what a public function returns or saves. Never a private variable, a call count of our own code or a render count.
- **Journeys find elements the way a person does:** `getByRole`, `getByLabel` and `getByText`. A `data-testid` only when there is no accessible name, and then the accessible name is the bug to fix.
- **Journeys go through the app fixture** (`src/tests/e2e/app.ts`): import `test` and `expect` from it, never from `@playwright/test`. It fixes the clock, blocks the network outside the app and fails the test on any console error.
- **Use `test`, never `it`.** Import `describe`, `expect` and `test` from `vitest`; there are no globals.

### Templates

`signIn` and `buildOrder` stand for helpers that the test file or `src/tests/fixtures/` defines.

```ts
// src/tests/e2e/checkout.e2e.ts
import { expect, test } from "@/tests/e2e/app";

test.describe("Checkout", () => {
	test("a paid order is listed in the order history after a reload", async ({
		page,
	}) => {
		await signIn(page);
		await page.goto("/cart");

		await page.getByRole("button", { name: "Pay" }).click();
		await page.reload();

		await expect(page.getByRole("row", { name: /Order #1/ })).toBeVisible();
	});
});
```

```ts
// src/features/orders/utils/orderTotal.spec.ts
import { describe, expect, test } from "vitest";

import { orderTotal } from "@features/orders/utils/orderTotal";
import { buildOrder } from "@/tests/fixtures/order";

describe("orderTotal", () => {
	test("a discount never takes the total below zero", () => {
		const order = buildOrder({
			items: [{ priceInCents: 500 }],
			discountInCents: 900,
		});

		const total = orderTotal(order);

		expect(total).toBe(0);
	});
});
```

## 5. Determinism

A test passes or fails the same way every time, on any machine, in any order.

- **Clock:** fixed. Journeys start at `NOW` from `src/tests/fixtures/clock.ts`, in its `TIME_ZONE`, which the Playwright config and the Vitest setup both use. Rules receive `now` as a parameter.
- **Random:** seeded. Shuffles and generated IDs take a seed or a generator, and the test fixes it.
- **Network:** none. Journeys reach only the app itself: the app fixture aborts every other request, and the client services answer from the MSW mocks. Rules and contracts never open a socket; contracts that need data use a test database that each run creates and drops.
- **Storage:** each test starts empty and builds what it needs through a fixture or the app's own actions.
- **Waiting:** never `waitForTimeout` or `sleep`. Wait for something the user would see.
- **Retries:** zero. A flaky test is a bug: fix it or delete it in the same PR.
- **Parallel:** tests don't share state, so every file runs in parallel.

## 6. Data and security

- **Fixtures are small and made up.** Never real user data, real names or real emails: use `example.test` addresses.
- **No secrets in tests.** Passwords, tokens and secrets are generated by the fixture and visibly fake. Keys marked live or production never appear.
- **Secrets never leak:** a rule test checks that what the app saves, sends to the browser or logs holds no token or password.
- **Every protected route, tRPC procedure and server action has a denied case:** without a session, with the wrong role, and on another user's resource.
- **User text is data:** once AI tools read it, a contract test sends input written as an instruction and checks that it is treated as input.
- **Journeys fail on any console error**, so a crash on any page fails the PR.

## 7. Coverage

Coverage is measured against risk, not as one percentage for the repo:

- **Journeys:** the journey map below lists every critical flow. A new page that changes user data adds a row.
- **Smoke:** every public route opens without a console error (`routes.e2e.ts`).
- **Sensitive modules:** the files on the sensitive list keep 90% line and branch coverage, enforced by the thresholds in `vitest.config.ts`. A new sensitive module adds its path there.
- **Bugs:** every fix adds a regression test at the highest level that reproduces it. Its title states the correct behavior, not the bug.

### Journey map

| Journey                                                    | Test            | Status                                    |
| ---------------------------------------------------------- | --------------- | ----------------------------------------- |
| A visitor is sent to sign-in when opening a protected page | `auth.e2e.ts`   | Done                                      |
| A visitor can start GitHub sign-in from the sign-in page   | `auth.e2e.ts`   | Partly: the button, not the OAuth sign-in |
| The session is empty when no one is signed in              | `auth.e2e.ts`   | Done                                      |
| Every public route opens without a console error           | `routes.e2e.ts` | Done                                      |

A new app keeps these rows while the flows exist and adds one for each critical flow, with its test file and a status: Done, Partly (and what is missing) or To do.

## 8. When to add a test

| Change                                               | Test                                                                                                 |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| A new rule on the sensitive list                     | Rule tests for each case, including empty and invalid input, and its path in the coverage thresholds |
| A new page                                           | A route in the smoke list; a journey if it changes user data                                         |
| A new tRPC procedure, server action or route handler | A contract test with an allowed and a denied case                                                    |
| A bug fix                                            | A regression test that fails before the fix                                                          |
| A refactor                                           | No new test; compare screenshots locally before and after when pages change                          |

## 9. Commands and CI

| Command              | Runs                                              |
| -------------------- | ------------------------------------------------- |
| `pnpm test`          | Rules and contracts                               |
| `pnpm test:coverage` | The same, and fails below the coverage thresholds |
| `pnpm test:e2e`      | Journeys and the route smoke against `pnpm dev`   |
| `pnpm lint`          | Biome and ESLint, including the test rules below  |
| `pnpm check`         | Lint, types and `pnpm test` (the pre-push hook)   |

CI runs lint, types, rules and contracts with coverage, the build, and journeys on every PR.

## 10. Review checklist

- [ ] The test is the right kind (section 1), and a rule test is on the sensitive list.
- [ ] The file name, `describe` and title follow section 3.
- [ ] Arrange, Act, Assert; one behavior; no logic in the body.
- [ ] It fails without the change: break the code once and watch it fail.
- [ ] No fixed waits, real network, real dates or shared state.
- [ ] No real personal data or secrets in fixtures.
- [ ] A protected route, procedure or action has its denied case.
- [ ] The journey map is updated when a flow is added or changed.

## 11. Enforcement

These parts of the standard are checked by tools, so a PR that breaks them fails:

- **ESLint** (`@vitest/eslint-plugin` on `*.spec.ts`, `eslint-plugin-playwright` on `src/tests/e2e/`): `test` instead of `it`, lowercase titles without "should", "works", "correctly", "properly" or "test", no focused tests, no skipped test without a reason (`// eslint-disable-next-line <rule> -- <reason>`), no `waitForTimeout`, no conditions in a test, and every test asserts something.
- **Vitest:** runs only `src/**/*.spec.{ts,tsx}`, in the `node` environment (rules and contracts are server code), with no globals and 90% line and branch thresholds on the sensitive modules.
- **Playwright:** runs only `src/tests/e2e/*.e2e.ts`, forbids `test.only`, and never retries.

The rest (the sensitive list, Arrange-Act-Assert, the journey map) is checked in review with section 10.
