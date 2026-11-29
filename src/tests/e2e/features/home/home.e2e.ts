import { expect, test } from "@playwright/test";

test("home page renders without runtime errors", async ({ page }) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));

	await page.goto("/");

	await expect(page).toHaveTitle(/boilerplate/i);
	await expect(
		page.getByRole("heading", { name: "boilerplate-next" }),
	).toBeVisible();
	expect(errors).toEqual([]);
});
