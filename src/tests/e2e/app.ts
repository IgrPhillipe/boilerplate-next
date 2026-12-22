import { test as base, expect, type Page } from "@playwright/test";
import type { User } from "better-auth";

import { signIn } from "@/tests/fixtures/auth";
import { NOW } from "@/tests/fixtures/clock";
import { APP_URL } from "@/tests/fixtures/e2e";

type Fixtures = {
	/**
	 * Every journey goes through it. The page clock starts at NOW, requests to any
	 * origin but the app are aborted, and a console error or an uncaught exception
	 * fails the test.
	 */
	app: void;
	/** A made-up user with a real session, whose cookie the browser already holds. */
	signedInUser: User;
	/** The page, signed in as `signedInUser`. */
	authenticatedPage: Page;
};

export const test = base.extend<Fixtures>({
	app: [
		async ({ page, context }, use) => {
			const errors: string[] = [];
			page.on("console", (message) => {
				if (message.type() === "error") errors.push(message.text());
			});
			page.on("pageerror", (error) => errors.push(error.message));
			await context.route(
				(url) => url.origin !== APP_URL,
				(route) => route.abort(),
			);
			await context.clock.setSystemTime(NOW);

			await use();

			expect(errors, "console errors").toEqual([]);
		},
		{ auto: true },
	],
	signedInUser: async ({ context }, use) => {
		const { user, cookies } = await signIn();
		await context.addCookies(cookies);
		await use(user);
	},
	authenticatedPage: async ({ page, signedInUser: _ }, use) => {
		await use(page);
	},
});

export { expect };
