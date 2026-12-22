import { afterEach, describe, expect, test, vi } from "vitest";

import { readAppUrl } from "@/config/appUrl";

describe("readAppUrl", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	test("the URL is the one of BETTER_AUTH_URL", () => {
		vi.stubEnv("BETTER_AUTH_URL", " https://app.example.test ");

		const url = readAppUrl();

		expect(url).toBe("https://app.example.test");
	});

	test("there is no URL when BETTER_AUTH_URL is blank", () => {
		vi.stubEnv("BETTER_AUTH_URL", "  ");

		const url = readAppUrl();

		expect(url).toBeUndefined();
	});

	test("reading fails, naming the variable, when it isn't an http URL", () => {
		vi.stubEnv("BETTER_AUTH_URL", "ftp://app.example.test");

		expect(() => readAppUrl()).toThrow(/BETTER_AUTH_URL/);
	});
});
