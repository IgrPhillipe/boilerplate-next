import { afterEach, describe, expect, test, vi } from "vitest";

import { getCaller } from "@/server/trpc/getCaller";

vi.mock("next/headers", () => ({
	headers: () => Promise.resolve(new Headers()),
}));

describe("getCaller", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test("a refused server call is logged once with its procedure", async () => {
		const log = vi.spyOn(console, "warn").mockImplementation(() => undefined);
		const caller = await getCaller();

		const call = caller.user.me();

		await expect(call).rejects.toMatchObject({ code: "UNAUTHORIZED" });
		expect(log).toHaveBeenCalledTimes(1);
		expect(log.mock.calls[0][0]).toContain('"path":"user.me"');
	});
});
