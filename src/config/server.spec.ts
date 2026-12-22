import { afterEach, describe, expect, test, vi } from "vitest";

import { parseServerEnv } from "@/config/server";
import { buildServerEnv } from "@/tests/fixtures/env";

const PLACEHOLDER_SECRET = "your-secret-here-padded-to-32-characters";

describe("parseServerEnv", () => {
	test("the port is read as a number when the environment is complete", () => {
		const env = buildServerEnv();

		const result = parseServerEnv(env);

		expect(result.DB_PORT).toBe(5432);
	});

	test.each([
		"BETTER_AUTH_SECRET",
		"BETTER_AUTH_URL",
		"DB_HOST",
		"DB_PORT",
		"DB_USER",
		"DB_PASSWORD",
		"DB_NAME",
	])("parsing fails and names %s when it is empty", (name) => {
		const env = buildServerEnv({ [name]: "" });

		expect(() => parseServerEnv(env)).toThrow(name);
	});

	test("parsing fails when BETTER_AUTH_SECRET is shorter than 32 characters", () => {
		const env = buildServerEnv({ BETTER_AUTH_SECRET: "too-short" });

		expect(() => parseServerEnv(env)).toThrow(
			/BETTER_AUTH_SECRET must be at least 32 characters/,
		);
	});

	test("parsing fails when BETTER_AUTH_SECRET is a placeholder in production", () => {
		const env = buildServerEnv({ BETTER_AUTH_SECRET: PLACEHOLDER_SECRET });

		expect(() => parseServerEnv(env)).toThrow(
			/BETTER_AUTH_SECRET is a placeholder/,
		);
	});

	test.each([
		{ value: "app dot test", reason: "not a URL" },
		{ value: "localhost:3000", reason: "missing its scheme" },
		{ value: "ftp://app.test", reason: "not http or https" },
	])("parsing fails when BETTER_AUTH_URL is $reason", ({ value }) => {
		const env = buildServerEnv({ BETTER_AUTH_URL: value });

		expect(() => parseServerEnv(env)).toThrow(
			/BETTER_AUTH_URL must be an http or https URL/,
		);
	});

	test("parsing fails when DB_PORT is above the last port", () => {
		const env = buildServerEnv({ DB_PORT: "65536" });

		expect(() => parseServerEnv(env)).toThrow(/DB_PORT must be a port number/);
	});

	test("an optional key is unset when it is blank", () => {
		const env = buildServerEnv({ GITHUB_CLIENT_ID: "  " });

		const result = parseServerEnv(env);

		expect(result.GITHUB_CLIENT_ID).toBeUndefined();
	});

	test("an optional key is kept when it is set", () => {
		const env = buildServerEnv({ GITHUB_CLIENT_ID: "fake-client-id" });

		const result = parseServerEnv(env);

		expect(result.GITHUB_CLIENT_ID).toBe("fake-client-id");
	});

	test("a placeholder BETTER_AUTH_SECRET is accepted in development", () => {
		const env = buildServerEnv({
			NODE_ENV: "development",
			BETTER_AUTH_SECRET: PLACEHOLDER_SECRET,
		});

		const result = parseServerEnv(env);

		expect(result.BETTER_AUTH_SECRET).toBe(PLACEHOLDER_SECRET);
	});
});

describe("getServerConfig", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	test("importing the module reads no variable, so a build needs none", async () => {
		vi.stubEnv("BETTER_AUTH_SECRET", "");
		vi.resetModules();

		const importing = import("@/config/server");

		await expect(importing).resolves.toHaveProperty("getServerConfig");
	});

	test("reading a value fails and names the variable that is missing", async () => {
		vi.stubEnv("BETTER_AUTH_SECRET", "");
		vi.resetModules();
		const { getServerConfig } = await import("@/config/server");

		expect(() => getServerConfig()).toThrow("BETTER_AUTH_SECRET");
	});
});
