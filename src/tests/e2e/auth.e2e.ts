import type { Page } from "@playwright/test";

import { expect, test } from "@/tests/e2e/app";

const signInOnGitHub = async (page: Page) => {
	await page.getByRole("button", { name: "Sign in with GitHub" }).click();
	await page.getByRole("link", { name: "Authorize" }).click();
};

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
		await page.goto("/dashboard?tab=2");

		await expect(page).toHaveURL("/sign-in?callbackUrl=%2Fdashboard%3Ftab%3D2");
	});

	test("a visitor lands on the protected page they asked for when they sign in", async ({
		page,
		app,
	}) => {
		const email = await app.joinGitHub();
		await page.goto("/dashboard?tab=2");

		await signInOnGitHub(page);

		await expect(page).toHaveURL("/dashboard?tab=2");
		await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
	});

	for (const callbackUrl of [
		"https://evil.example",
		"//evil.example",
		"/\\evil.example",
		"/%2F%2Fevil.example",
		"/%255Cevil.example",
	]) {
		test(`a visitor lands on the home page when they sign in with the callback ${callbackUrl}`, async ({
			page,
			app,
		}) => {
			await app.joinGitHub();
			await page.goto(`/sign-in?${new URLSearchParams({ callbackUrl })}`);

			await signInOnGitHub(page);

			await expect(page).toHaveURL("/");
		});
	}

	test("a callback on another site is refused when Better Auth's API is called directly", async ({
		request,
	}) => {
		const response = await request.post("/api/auth/sign-in/social", {
			headers: { origin: "http://localhost:3000" },
			data: { provider: "github", callbackURL: "https://evil.example" },
		});

		expect(response.status()).toBe(403);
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

		await page.goto("/dashboard?tab=2");

		await expect(page).toHaveURL("/sign-in?callbackUrl=%2Fdashboard%3Ftab%3D2");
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
		expect(response.headers().location).toBe(
			"/sign-in?callbackUrl=%2Fdashboard",
		);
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

	test("going back after signing out shows sign-in and nothing of the user", async ({
		authenticatedPage,
		signedInUser,
	}) => {
		await authenticatedPage.goto("/dashboard?tab=1");
		await authenticatedPage.goto("/dashboard?tab=2");
		await authenticatedPage.getByRole("button", { name: "Sign out" }).click();
		await expect(authenticatedPage).toHaveURL("/sign-in");

		await authenticatedPage.goBack();

		await expect(authenticatedPage).toHaveURL(
			"/sign-in?callbackUrl=%2Fdashboard%3Ftab%3D1",
		);
		await expect(authenticatedPage.getByText(signedInUser.email)).toBeHidden();
	});

	test("nothing the tab held in memory is left when the user signs out", async ({
		authenticatedPage,
	}) => {
		await authenticatedPage.goto("/dashboard");
		await authenticatedPage.evaluate(() =>
			Object.assign(window, { keptInMemory: true }),
		);

		await authenticatedPage.getByRole("button", { name: "Sign out" }).click();

		await expect(authenticatedPage).toHaveURL("/sign-in");
		const kept = await authenticatedPage.evaluate(
			() => "keptInMemory" in window,
		);
		expect(kept).toBe(false);
	});

	test('the "Sign out" button is disabled while signing out', async ({
		authenticatedPage: page,
		context,
	}) => {
		const answer = Promise.withResolvers<void>();
		await context.route("**/api/auth/sign-out", async (route) => {
			await answer.promise;
			await route.continue();
		});
		await page.goto("/dashboard");
		const button = page.getByRole("button", { name: "Sign out" });

		await button.click();

		await expect(button).toBeDisabled();
		answer.resolve();
		await expect(page).toHaveURL("/sign-in");
	});

	test("a page the browser kept frozen loads again when it is shown", async ({
		page,
	}) => {
		await page.goto("/");
		await page.evaluate(() => Object.assign(window, { keptInMemory: true }));

		// Playwright turns the back/forward cache off, so the event is fired here.
		await expect(async () => {
			const kept = await page.evaluate(() => {
				window.dispatchEvent(
					new PageTransitionEvent("pageshow", { persisted: true }),
				);
				return "keptInMemory" in window;
			});
			expect(kept).toBe(false);
		}).toPass({ timeout: 5_000 });
	});

	test('a user without JavaScript is signed out when clicking "Sign out"', async ({
		browser,
		baseURL,
		signedInUser: _,
		context,
	}) => {
		const plain = await browser.newContext({
			baseURL,
			javaScriptEnabled: false,
			storageState: await context.storageState(),
		});
		const page = await plain.newPage();
		await page.goto("/dashboard");

		await page.getByRole("button", { name: "Sign out" }).click();

		await expect(page).toHaveURL("/sign-in");
		const session = await page.request.get("/api/auth/get-session");
		expect(await session.json()).toBeNull();
		await plain.close();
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
