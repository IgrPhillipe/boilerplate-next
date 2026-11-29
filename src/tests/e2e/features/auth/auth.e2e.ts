import { expect, test } from "@playwright/test";

test("sign-in page offers GitHub sign-in", async ({ page }) => {
	await page.goto("/sign-in");

	await expect(page.getByRole("heading", { name: "Sign In" })).toBeVisible();
	await expect(
		page.getByRole("button", { name: "Sign in with GitHub" }),
	).toBeVisible();
});

test("protected routes redirect anonymous users to sign-in", async ({
	page,
}) => {
	await page.goto("/dashboard");

	await expect(page).toHaveURL(/\/sign-in$/);
});

test("the Auth.js API answers with an empty session", async ({ request }) => {
	const response = await request.get("/api/auth/session");

	expect(response.status()).toBe(200);
	expect(await response.json()).toBeNull();
});
