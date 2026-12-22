import { afterEach, describe, expect, test, vi } from "vitest";

import { register } from "@/instrumentation";

/** Stands in for `process.exit`, which would end the test runner. */
const watchExit = () => {
	vi.spyOn(console, "error").mockImplementation(() => undefined);
	return vi.spyOn(process, "exit").mockImplementation(() => undefined as never);
};

const stubServer = ({ mode = "production", secret = "" } = {}) => {
	vi.stubEnv("NEXT_RUNTIME", "nodejs");
	vi.stubEnv("NODE_ENV", mode);
	vi.stubEnv("BETTER_AUTH_SECRET", secret);
};

describe("register", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	test("a production server exits with 1 when a variable is missing", async () => {
		const exit = watchExit();
		stubServer();

		await register();

		expect(exit).toHaveBeenCalledWith(1);
	});

	test("a production server starts when the environment is complete", async () => {
		const exit = watchExit();
		stubServer({ secret: "fake-better-auth-secret-for-tests-0123456789" });

		await register();

		expect(exit).not.toHaveBeenCalled();
	});

	test("a development server starts when a variable is missing", async () => {
		const exit = watchExit();
		stubServer({ mode: "development" });

		await register();

		expect(exit).not.toHaveBeenCalled();
	});
});
