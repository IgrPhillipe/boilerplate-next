import { afterEach, describe, expect, test, vi } from "vitest";

/** `prisma.config.ts` as the Prisma CLI loads it, with the variables stubbed. */
const loadConfig = async () => {
	vi.resetModules();
	const { default: config } = await import("./prisma.config");
	return config;
};

describe("prisma.config", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	test("a password with URL characters is encoded in the datasource", async () => {
		vi.stubEnv("DB_PASSWORD", "p@ss/word#1");

		const config = await loadConfig();

		expect(config.datasource?.url).toContain(":p%40ss%2Fword%231@localhost:");
	});

	test("there is no datasource when the database variables are not set", async () => {
		vi.stubEnv("DB_HOST", "");

		const config = await loadConfig();

		expect(config.datasource).toBeUndefined();
	});
});
