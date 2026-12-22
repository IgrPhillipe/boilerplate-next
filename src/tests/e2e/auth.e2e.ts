import { expect, test } from "@/tests/e2e/app";
import { APP_URL } from "@/tests/fixtures/e2e";

const SIGN_IN_WITH_THE_WAY_BACK = "/sign-in?callbackUrl=%2Fdashboard%3Ftab%3D2";

test.describe("Auth", () => {
	test("a visitor lands on the protected page they asked for when they sign in", async ({
		page,
		context,
	}) => {
		// GitHub's authorize page. `fakeGitHub.ts` reads the code as the user's login.
		const login = `user-${crypto.randomUUID()}`;
		await context.route(
			"https://github.com/login/oauth/authorize?*",
			(route) => {
				const { searchParams } = new URL(route.request().url());
				const back = `${searchParams.get("redirect_uri")}?code=${login}&state=${searchParams.get("state")}`;
				return route.fulfill({
					contentType: "text/html",
					body: `<a href="${back}">Authorize</a>`,
				});
			},
		);
		await page.goto("/dashboard?tab=2");
		await expect(page).toHaveURL(SIGN_IN_WITH_THE_WAY_BACK);

		await page.getByRole("button", { name: "Sign in with GitHub" }).click();
		await page.getByRole("link", { name: "Authorize" }).click();

		await expect(page).toHaveURL("/dashboard?tab=2");
		await expect(
			page.getByText(`Signed in as ${login}@example.test`),
		).toBeVisible();
	});

	test("a visitor is sent to sign-in when their session cookie is forged", async ({
		page,
		context,
	}) => {
		await context.addCookies([
			{
				name: "better-auth.session_token",
				value: "forged.token",
				url: APP_URL,
			},
		]);

		await page.goto("/dashboard?tab=2");

		await expect(page).toHaveURL(SIGN_IN_WITH_THE_WAY_BACK);
	});

	test("going back after signing out shows sign-in and nothing of the user", async ({
		authenticatedPage: page,
		signedInUser,
	}) => {
		await page.goto("/dashboard?tab=2");
		await page.goto("/dashboard");
		await expect(page.getByText(signedInUser.email)).toBeVisible();
		await page.getByRole("button", { name: "Sign out" }).click();
		await expect(page).toHaveURL("/sign-in");

		await page.goBack();

		await expect(page).toHaveURL(SIGN_IN_WITH_THE_WAY_BACK);
		await expect(page.getByText(signedInUser.email)).toBeHidden();
		const session = await page.request.get("/api/auth/get-session");
		expect(await session.json()).toBeNull();
	});
});
