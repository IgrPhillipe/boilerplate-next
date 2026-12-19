import { describe, expect, test } from "vitest";

import { parseClientEnv } from "@/config/client";

describe("parseClientEnv", () => {
	test("the API URL is /api when the browser sees no variables", () => {
		const env = {};

		const result = parseClientEnv(env);

		expect(result.NEXT_PUBLIC_API_URL).toBe("/api");
	});

	test("the API URL is /api when NEXT_PUBLIC_API_URL is blank", () => {
		const env = { NEXT_PUBLIC_API_URL: "  " };

		const result = parseClientEnv(env);

		expect(result.NEXT_PUBLIC_API_URL).toBe("/api");
	});

	test("the API URL is kept when NEXT_PUBLIC_API_URL is set", () => {
		const env = { NEXT_PUBLIC_API_URL: "https://api.example.test" };

		const result = parseClientEnv(env);

		expect(result.NEXT_PUBLIC_API_URL).toBe("https://api.example.test");
	});

	test("parsing fails when NEXT_PUBLIC_API_URL is not a string", () => {
		const env = { NEXT_PUBLIC_API_URL: 42 };

		expect(() => parseClientEnv(env)).toThrow(/NEXT_PUBLIC_API_URL/);
	});
});
