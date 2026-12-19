import { expect, test } from "@/tests/e2e/app";

test.describe("Auth", () => {
	test('"Sign in with GitHub" is offered when a visitor opens the sign-in page', async ({
		page,
	}) => {
		await page.goto("/sign-in");

		await expect(page.getByRole("heading", { name: "Sign In" })).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Sign in with GitHub" }),
		).toBeVisible();
	});

	test("a visitor is sent to sign-in when opening a protected page", async ({
		page,
	}) => {
		await page.goto("/dashboard");

		await expect(page).toHaveURL(/\/sign-in$/);
	});

	test("the session is empty when no one is signed in", async ({ request }) => {
		const response = await request.get("/api/auth/session");

		expect(response.status()).toBe(200);
		expect(await response.json()).toBeNull();
	});
});
