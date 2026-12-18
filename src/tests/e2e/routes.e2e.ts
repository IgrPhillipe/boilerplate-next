import { expect, test } from "@/tests/e2e/app";

const PUBLIC_ROUTES = [
	{ path: "/", heading: "boilerplate-next" },
	{ path: "/sign-in", heading: "Sign In" },
	{ path: "/sign-up", heading: "Create Account" },
];

test.describe("Routes", () => {
	for (const { path, heading } of PUBLIC_ROUTES) {
		test(`${path} shows "${heading}" without console errors when opened`, async ({
			page,
		}) => {
			await page.goto(path);

			await expect(page).toHaveTitle(/boilerplate/i);
			await expect(page.getByRole("heading", { name: heading })).toBeVisible();
		});
	}
});
