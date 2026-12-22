import { expect, test } from "@/tests/e2e/app";

test.describe("Mocks", () => {
	test("a failure forced by the journey answers the page's next call to the external API", async ({
		page,
		app,
	}) => {
		await app.failWith({
			method: "get",
			path: "things",
			status: 503,
			code: "UNAVAILABLE",
		});
		await page.goto("/");
		await app.mocksReady();

		const answer = await page.evaluate(async () => {
			const response = await fetch("/api/things");
			return {
				status: response.status,
				body: (await response.json()) as unknown,
			};
		});

		expect(answer).toEqual({ status: 503, body: { code: "UNAVAILABLE" } });
	});
});
