import { TRPCError } from "@trpc/server";
import { afterEach, describe, expect, test, vi } from "vitest";

import { logTrpcError } from "@/server/trpc/logTrpcError";

const spyOnLog = (level: "error" | "warn") =>
	vi.spyOn(console, level).mockImplementation(() => undefined);

describe("logTrpcError", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test("an internal error is logged with its procedure and where it was thrown", () => {
		const log = spyOnLog("error");
		const error = new TRPCError({
			code: "INTERNAL_SERVER_ERROR",
			cause: new RangeError("boom"),
		});

		logTrpcError({ error, path: "user.me", type: "query" });

		expect(log).toHaveBeenCalledWith(
			expect.stringMatching(
				/^\[trpc] query user\.me failed: INTERNAL_SERVER_ERROR \(RangeError\)\n\s+at /,
			),
		);
	});

	test("the log of an internal error leaves the message out", () => {
		const log = spyOnLog("error");
		const cause = new Error(
			"password=hunter2\n    at typed-by-the-user (value)",
		);
		const error = new TRPCError({ code: "INTERNAL_SERVER_ERROR", cause });

		logTrpcError({ error, path: "user.me", type: "query" });

		expect(String(log.mock.calls)).not.toMatch(/hunter2|typed-by-the-user/);
	});

	test("an internal error without a stack is logged as its summary alone", () => {
		const log = spyOnLog("error");
		const cause = new Error("password=hunter2");
		cause.stack = undefined;
		const error = new TRPCError({ code: "INTERNAL_SERVER_ERROR", cause });

		logTrpcError({ error, path: "user.me", type: "query" });

		expect(log).toHaveBeenCalledWith(
			"[trpc] query user.me failed: INTERNAL_SERVER_ERROR (Error)\n",
		);
	});

	test("a refused call is logged as a warning, in one line", () => {
		const log = spyOnLog("warn");
		const error = new TRPCError({ code: "UNAUTHORIZED" });

		logTrpcError({ error, path: undefined, type: "unknown" });

		expect(log).toHaveBeenCalledWith(
			"[trpc] unknown <no path> failed: UNAUTHORIZED (TRPCError)",
		);
	});
});
