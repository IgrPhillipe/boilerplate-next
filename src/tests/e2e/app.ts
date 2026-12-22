import {
	test as base,
	type ConsoleMessage,
	expect,
	type Page,
} from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import type { User } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { MOCK_FAILURES_KEY, type MockFailure } from "@/mocks/failures";
import { PrismaClient } from "@/server/db/generated/client";
import { databaseUrl } from "@/tests/database";
import { buildTestAuth, signIn, type TestAuth } from "@/tests/fixtures/auth";
import { NOW } from "@/tests/fixtures/clock";
import { APP_URL, E2E_DB_NAME } from "@/tests/fixtures/e2e";

export type App = {
	/** Waits until the mock API answers. Call it after a page load, before relying on a mock. */
	mocksReady: () => Promise<void>;
	/**
	 * Makes the mock API answer a call with an error, from the next page load
	 * on. The failed response and the error the app logs for it don't fail the
	 * test: the journey checks what the user sees instead.
	 */
	failWith: (failure: MockFailure) => Promise<void>;
	/**
	 * Lets through the console errors a journey provokes on purpose: those whose
	 * text or source URL matches `pattern`.
	 */
	expectError: (pattern: RegExp) => void;
	/**
	 * Makes GitHub's authorize page offer "Authorize", which sends a new made-up
	 * user back to the app. Returns the e-mail that user signs in with.
	 */
	joinGitHub: () => Promise<string>;
};

const AUTHORIZE_URL = /^https:\/\/github\.com\/login\/oauth\/authorize\?/;

/** GitHub's authorize page, whose link goes back to the app as `login`. */
const authorizePage = ({ url, login }: { url: string; login: string }) => {
	const { searchParams } = new URL(url);
	const back = new URL(searchParams.get("redirect_uri") ?? "");
	back.searchParams.set("code", login);
	back.searchParams.set("state", searchParams.get("state") ?? "");
	return `<a href="${back.href.replaceAll("&", "&amp;")}">Authorize</a>`;
};

/** The end of the URL a failure answers: `items/:id` -> `/items/<id>`. */
const failureUrl = ({ path }: MockFailure) =>
	new RegExp(`/${path.replace(/:[^/]+/g, "[^/?]+")}(?:\\?|$)`);

/**
 * The fixture every journey goes through, so it is automatic. The page clock
 * starts at NOW and ticks from there, like Vitest's. Requests to any origin
 * but the app are aborted, and a console error or an uncaught exception fails
 * the test. The locale and the time zone come from playwright.config.ts.
 */
type Fixtures = {
	app: App;
	/** A made-up user with a real session, whose cookie the browser already holds. */
	signedInUser: User;
	/** The page, signed in as `signedInUser`. */
	authenticatedPage: Page;
};

type WorkerFixtures = {
	/** The app's Better Auth rules with Better Auth's test helpers, on the journeys' database. */
	testAuth: TestAuth;
};

export const test = base.extend<Fixtures, WorkerFixtures>({
	testAuth: [
		// biome-ignore lint/correctness/noEmptyPattern: Playwright reads the fixtures a fixture needs from this pattern; this one needs none
		async ({}, use) => {
			const db = new PrismaClient({
				adapter: new PrismaPg({ connectionString: databaseUrl(E2E_DB_NAME) }),
			});
			await use(
				buildTestAuth({
					database: prismaAdapter(db, { provider: "postgresql" }),
					baseURL: APP_URL,
				}),
			);
			await db.$disconnect();
		},
		{ scope: "worker" },
	],
	signedInUser: async ({ context, testAuth }, use) => {
		const { user, cookies } = await signIn(testAuth);
		await context.addCookies(cookies);
		await use(user);
	},
	authenticatedPage: async ({ page, signedInUser: _ }, use) => {
		await use(page);
	},
	app: [
		async ({ page, context, baseURL }, use) => {
			const errors: string[] = [];
			const failures: MockFailure[] = [];
			const expected: RegExp[] = [];
			const appOrigin = new URL(baseURL ?? "http://localhost:3000").origin;
			const isForcedFailure = (message: ConsoleMessage) =>
				failures.some((failure) =>
					failureUrl(failure).test(message.location().url),
				);
			page.on("console", (message) => {
				if (message.type() !== "error" || isForcedFailure(message)) return;
				const source = `${message.text()} ${message.location().url}`;
				if (expected.some((pattern) => pattern.test(source))) return;
				errors.push(message.text());
			});
			page.on("pageerror", (error) => errors.push(error.message));
			await context.route(
				(url) => url.origin !== appOrigin,
				(route) => route.abort(),
			);
			await context.clock.setSystemTime(NOW);

			await use({
				mocksReady: async () => {
					await page.waitForFunction(
						() => document.documentElement.dataset.mockWorker === "ready",
					);
				},
				failWith: async (failure) => {
					failures.push(failure);
					await context.addInitScript(
						([key, value]) => localStorage.setItem(key, value),
						[MOCK_FAILURES_KEY, JSON.stringify(failures)],
					);
				},
				expectError: (pattern) => {
					expected.push(pattern);
				},
				joinGitHub: async () => {
					const login = `user-${crypto.randomUUID()}`;
					await context.route(AUTHORIZE_URL, (route) =>
						route.fulfill({
							contentType: "text/html",
							body: authorizePage({ url: route.request().url(), login }),
						}),
					);
					return `${login}@example.test`;
				},
			});

			expect(errors, "console errors").toEqual([]);
		},
		{ auto: true },
	],
});

export { expect };
