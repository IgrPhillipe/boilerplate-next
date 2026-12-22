import { afterEach, describe, expect, test, vi } from "vitest";

import nextConfig from "./next.config";

const headerNames = async () => {
	const rules = (await nextConfig.headers?.()) ?? [];
	return rules.flatMap(({ headers }) => headers.map(({ key }) => key));
};

describe("next.config headers", () => {
	afterEach(() => vi.unstubAllEnvs());

	test("production sends HSTS", async () => {
		vi.stubEnv("NODE_ENV", "production");

		const names = await headerNames();

		expect(names).toContain("Strict-Transport-Security");
	});

	test("development leaves HSTS out", async () => {
		vi.stubEnv("NODE_ENV", "development");

		const names = await headerNames();

		expect(names).not.toContain("Strict-Transport-Security");
	});
});
