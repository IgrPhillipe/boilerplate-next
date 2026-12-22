import { expect, test } from "@/tests/e2e/app";

test.describe("Screens for what went wrong", () => {
	test("an unknown address shows the not-found screen, with a way home", async ({
		page,
		app,
	}) => {
		app.expectError(/does-not-exist/);
		const response = await page.goto("/does-not-exist");

		const heading = page.getByRole("heading", { name: "Page not found" });
		await expect(heading).toBeFocused();
		await page.getByRole("link", { name: "Go to home" }).click();

		expect(response?.status()).toBe(404);
		await expect(
			page.getByRole("heading", { name: "boilerplate-next" }),
		).toBeVisible();
	});

	test("a page that throws shows the error screen, and trying again recovers", async ({
		authenticatedPage: page,
		context,
		app,
	}) => {
		// Signing out fails while this answer stands in, so the dashboard throws.
		app.expectError(/api\/auth\/sign-out|Signing out was answered 500/);
		await context.route("**/api/auth/sign-out", (route) =>
			route.fulfill({ status: 500 }),
		);
		await page.goto("/dashboard");
		await page.getByRole("button", { name: "Sign out" }).click();

		const heading = page.getByRole("heading", { name: "Something went wrong" });
		await expect(heading).toBeFocused();
		await expect(page.getByRole("main")).not.toContainText("Signing out");
		await expect(page.getByRole("link", { name: "Go to home" })).toBeVisible();
		await page.getByRole("button", { name: "Try again" }).click();

		await expect(
			page.getByRole("heading", { name: "Dashboard" }),
		).toBeVisible();
	});
});
