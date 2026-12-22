import { afterEach, describe, expect, test, vi } from "vitest";

import { refuseStartWithInvalidEnv } from "@/config/startup";

describe("refuseStartWithInvalidEnv", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	test("a placeholder secret is refused when NODE_ENV says development", () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		const exit = vi
			.spyOn(process, "exit")
			.mockImplementation(() => undefined as never);
		vi.stubEnv("NODE_ENV", "development");
		vi.stubEnv(
			"BETTER_AUTH_SECRET",
			"your-secret-here-padded-to-32-characters",
		);

		refuseStartWithInvalidEnv();

		expect(exit).toHaveBeenCalledWith(1);
	});
});
