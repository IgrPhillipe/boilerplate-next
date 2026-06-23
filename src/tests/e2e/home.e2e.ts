import { expect, test } from "@playwright/test";

test("home page loads", async ({ page }) => {
	await page.goto("/");
	await expect(page).toHaveTitle(/boilerplate/i);
});

test("home page renders content", async ({ page }) => {
	await page.goto("/");
	await expect(page.locator("body")).toBeVisible();
});
