import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { GET } from "@/app/api/trpc/[trpc]/route";
import { SERVER_ENV } from "@/tests/fixtures/env";

describe("/api/trpc", () => {
	beforeEach(() => {
		for (const [name, value] of Object.entries(SERVER_ENV)) {
			vi.stubEnv(name, value);
		}
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	test("a failed call is logged on the server without what the caller typed", async () => {
		const log = vi.spyOn(console, "warn").mockImplementation(() => undefined);
		const request = new Request(
			"http://app.test/api/trpc/nope?input=typed-secret",
		);

		const response = await GET(request);

		expect(response.status).toBe(404);
		expect(log).toHaveBeenCalledWith(expect.stringContaining('"path":"nope"'));
		expect(String(log.mock.calls)).not.toContain("typed-secret");
	});
});
