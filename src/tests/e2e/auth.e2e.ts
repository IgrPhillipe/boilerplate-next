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

	test('a visitor is sent to GitHub when clicking "Sign in with GitHub"', async ({
		page,
	}) => {
		await page.goto("/sign-in");
		const leaving = page.waitForRequest(/^https:\/\/github\.com\//);

		await page.getByRole("button", { name: "Sign in with GitHub" }).click();

		const authorize = new URL((await leaving).url());
		expect(authorize.pathname).toBe("/login/oauth/authorize");
		expect(authorize.searchParams.get("redirect_uri")).toBe(
			"http://localhost:3000/api/auth/callback/github",
		);
	});

	test("a visitor is sent to sign-in when opening a protected page", async ({
		page,
	}) => {
		await page.goto("/dashboard");

		await expect(page).toHaveURL(/\/sign-in$/);
	});

	test("a signed-in user sees their e-mail when opening the dashboard", async ({
		authenticatedPage,
		signedInUser,
	}) => {
		await authenticatedPage.goto("/dashboard");

		await expect(
			authenticatedPage.getByRole("heading", { name: "Dashboard" }),
		).toBeVisible();
		await expect(
			authenticatedPage.getByText(`Signed in as ${signedInUser.email}`),
		).toBeVisible();
	});

	test("a visitor is sent to sign-in when their session cookie outlives the user", async ({
		page,
		signedInUser,
		testAuth,
	}) => {
		const { test: helpers } = await testAuth.$context;
		await helpers.deleteUser(signedInUser.id);

		await page.goto("/dashboard");

		await expect(page).toHaveURL(/\/sign-in$/);
	});

	test("a forged session cookie gets a redirect and none of the dashboard", async ({
		request,
	}) => {
		const headers = { cookie: "better-auth.session_token=forged.token" };

		const response = await request.get("/dashboard", {
			headers,
			maxRedirects: 0,
		});

		expect(response.status()).toBe(307);
		expect(response.headers().location).toMatch(/\/sign-in$/);
		expect(await response.text()).not.toContain("Signed in as");
	});

	test('a signed-in user is signed out when clicking "Sign out"', async ({
		authenticatedPage,
	}) => {
		await authenticatedPage.goto("/dashboard");

		await authenticatedPage.getByRole("button", { name: "Sign out" }).click();

		await expect(authenticatedPage).toHaveURL(/\/sign-in$/);
		const session = await authenticatedPage.request.get(
			"/api/auth/get-session",
		);
		expect(await session.json()).toBeNull();
	});

	test("the session is empty when no one is signed in", async ({ request }) => {
		const response = await request.get("/api/auth/get-session");

		expect(response.status()).toBe(200);
		expect(await response.json()).toBeNull();
	});

	test("the session names the user when they are signed in", async ({
		authenticatedPage,
		signedInUser,
	}) => {
		const response = await authenticatedPage.request.get(
			"/api/auth/get-session",
		);

		expect(response.status()).toBe(200);
		expect(await response.json()).toMatchObject({
			user: { id: signedInUser.id, email: signedInUser.email },
		});
	});
});
