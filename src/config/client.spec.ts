import { afterEach, describe, expect, test, vi } from "vitest";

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

describe("AppConfig.API_MOCKING", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	const readMocking = async (nodeEnv: string, value: string) => {
		vi.stubEnv("NODE_ENV", nodeEnv);
		vi.stubEnv("NEXT_PUBLIC_API_MOCKING", value);
		vi.resetModules();
		const { AppConfig } = await import("@/config/client");
		return AppConfig.API_MOCKING;
	};

	test.each([
		{ nodeEnv: "development", value: "on", mocking: true },
		{ nodeEnv: "development", value: "", mocking: false },
		{ nodeEnv: "development", value: "off", mocking: false },
		{ nodeEnv: "production", value: "on", mocking: false },
	])(
		'mocking is $mocking in $nodeEnv when the variable is "$value"',
		async ({ nodeEnv, value, mocking }) => {
			const result = await readMocking(nodeEnv, value);

			expect(result).toBe(mocking);
		},
	);

	test("parsing fails when NEXT_PUBLIC_API_MOCKING is another word", () => {
		const env = { NEXT_PUBLIC_API_MOCKING: "yes" };

		expect(() => parseClientEnv(env)).toThrow(/NEXT_PUBLIC_API_MOCKING/);
	});
});
