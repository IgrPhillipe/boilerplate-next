import { test as base, type ConsoleMessage, expect } from "@playwright/test";

import { MOCK_FAILURES_KEY, type MockFailure } from "@/mocks/failures";
import { NOW } from "@/tests/fixtures/clock";

export type App = {
	/** Waits until the mock API answers. Call it after a page load, before relying on a mock. */
	mocksReady: () => Promise<void>;
	/**
	 * Makes the mock API answer a call with an error, from the next page load
	 * on. The failed response and the error the app logs for it don't fail the
	 * test: the journey checks what the user sees instead.
	 */
	failWith: (failure: MockFailure) => Promise<void>;
};

/** The URL a failure answers: `users/:id` -> `/api/users/<id>`. */
const failureUrl = ({ path }: MockFailure) =>
	new RegExp(`/api/${path.replace(/:[^/]+/g, "[^/?]+")}(?:\\?|$)`);

/**
 * The fixture every journey goes through, so it is automatic. The page clock
 * starts at NOW and ticks from there, like Vitest's. Requests to any origin
 * but the app are aborted, and a console error or an uncaught exception fails
 * the test. The locale and the time zone come from playwright.config.ts.
 */
export const test = base.extend<{ app: App }>({
	app: [
		async ({ page, context, baseURL }, use) => {
			const errors: string[] = [];
			const failures: MockFailure[] = [];
			const appOrigin = new URL(baseURL ?? "http://localhost:3000").origin;
			const isForcedFailure = (message: ConsoleMessage) =>
				failures.some((failure) =>
					failureUrl(failure).test(message.location().url),
				);
			page.on("console", (message) => {
				if (message.type() !== "error" || isForcedFailure(message)) return;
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
			});

			expect(errors, "console errors").toEqual([]);
		},
		{ auto: true },
	],
});

export { expect };
