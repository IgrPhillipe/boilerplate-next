import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const validEnv = {
	NODE_ENV: "production",
	DB_HOST: "localhost",
	DB_PORT: "5432",
	DB_USER: "postgres",
	DB_PASSWORD: "postgres",
	DB_NAME: "boilerplate",
	AUTH_SECRET: "k3Qm1u0vX9yJ2pR7sT4wZ8aB6cD5eF1gH0iL2nO3",
};

const loadParser = async () => {
	// The module validates process.env on import; give it a valid one.
	for (const [name, value] of Object.entries(validEnv)) vi.stubEnv(name, value);
	const { parseServerEnv } = await import("@/config/server");
	return parseServerEnv;
};

afterEach(() => vi.unstubAllEnvs());

describe("parseServerEnv", () => {
	it("accepts a complete environment", async () => {
		const parseServerEnv = await loadParser();

		expect(parseServerEnv(validEnv).DB_PORT).toBe(5432);
	});

	it.each([
		"AUTH_SECRET",
		"DB_HOST",
		"DB_PORT",
		"DB_USER",
		"DB_PASSWORD",
		"DB_NAME",
	])("requires %s and names it in the error", async (name) => {
		const parseServerEnv = await loadParser();

		expect(() => parseServerEnv({ ...validEnv, [name]: "" })).toThrow(name);
	});

	it("rejects a short AUTH_SECRET", async () => {
		const parseServerEnv = await loadParser();

		expect(() =>
			parseServerEnv({ ...validEnv, AUTH_SECRET: "too-short" }),
		).toThrow(/AUTH_SECRET must be at least 32 characters/);
	});

	it("rejects a placeholder AUTH_SECRET in production only", async () => {
		const parseServerEnv = await loadParser();
		const placeholder = "your-secret-here-padded-to-32-characters";

		expect(() =>
			parseServerEnv({ ...validEnv, AUTH_SECRET: placeholder }),
		).toThrow(/AUTH_SECRET is a placeholder/);
		expect(
			parseServerEnv({
				...validEnv,
				NODE_ENV: "development",
				AUTH_SECRET: placeholder,
			}).AUTH_SECRET,
		).toBe(placeholder);
	});
});
