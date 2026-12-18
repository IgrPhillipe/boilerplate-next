import { test as base, expect } from "@playwright/test";

import { NOW } from "@/tests/fixtures/clock";

/**
 * Every journey imports `test` and `expect` from here. The page starts at the
 * fixed `NOW`, can reach only the app itself, and fails the test on any
 * console error or uncaught exception.
 */
export const test = base.extend({
	page: async ({ page, baseURL }, use) => {
		const errors: string[] = [];
		const appOrigin = new URL(baseURL ?? "http://localhost:3000").origin;
		page.on("console", (message) => {
			if (message.type() === "error") errors.push(message.text());
		});
		page.on("pageerror", (error) => errors.push(error.message));
		await page.route(
			(url) => url.origin !== appOrigin,
			(route) => route.abort(),
		);
		await page.clock.setFixedTime(NOW);

		await use(page);

		expect(errors, "console errors").toEqual([]);
	},
});

export { expect };
