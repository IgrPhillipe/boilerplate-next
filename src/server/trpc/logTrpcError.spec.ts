import { TRPCError } from "@trpc/server";
import { afterEach, describe, expect, test, vi } from "vitest";

import {
	createCallerFactory,
	createTRPCRouter,
	publicProcedure,
} from "@/server/trpc";
import { logTrpcError, reportCallerError } from "@/server/trpc/logTrpcError";
import { buildContext } from "@/tests/fixtures/session";

/** Matches a stack with at least one frame. */
const aFrame: unknown = expect.arrayContaining([expect.stringMatching(/^at /)]);

const spyOnLog = (level: "error" | "warn") =>
	vi.spyOn(console, level).mockImplementation(() => undefined);

/** The events a spied console method received, parsed back. */
const eventsOf = (log: ReturnType<typeof spyOnLog>) =>
	log.mock.calls.map(
		([line]) => JSON.parse(line as string) as Record<string, unknown>,
	);

/** `onError` of a batch URL that names `paths` procedures that don't exist. */
const logUnknownPaths = (paths: number, req: Request) =>
	Array.from({ length: paths }, (_, index) =>
		logTrpcError({
			error: new TRPCError({ code: "NOT_FOUND" }),
			path: `nope${index}`,
			type: "unknown",
			req,
		}),
	);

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

		expect(eventsOf(log)).toEqual([
			{
				source: "trpc",
				type: "query",
				path: "user.me",
				code: "INTERNAL_SERVER_ERROR",
				error: "RangeError",
				stack: aFrame,
				thrownAt: aFrame,
			},
		]);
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

	test("an internal error without a stack is logged with no frames", () => {
		const log = spyOnLog("error");
		const cause = new Error("password=hunter2");
		cause.stack = undefined;
		const error = new TRPCError({ code: "INTERNAL_SERVER_ERROR", cause });

		logTrpcError({ error, path: "user.me", type: "query" });

		expect(eventsOf(log)).toMatchObject([{ stack: [] }]);
	});

	test.each(["BAD_GATEWAY", "SERVICE_UNAVAILABLE", "GATEWAY_TIMEOUT"] as const)(
		"a %s is logged with its frames, the external status and the error code",
		(code) => {
			const log = spyOnLog("error");
			const socket = Object.assign(new Error("db.internal"), {
				code: "ECONNREFUSED",
			});
			const external = Object.assign(
				new Error("GET https://billing.internal?apiKey=fake-key", {
					cause: socket,
				}),
				{ response: { status: 503 } },
			);
			const error = new TRPCError({ code, cause: external });

			logTrpcError({ error, path: "user.me", type: "query" });

			expect(eventsOf(log)).toMatchObject([
				{
					code,
					externalStatus: 503,
					errorCode: "ECONNREFUSED",
					stack: aFrame,
				},
			]);
			expect(String(log.mock.calls)).not.toMatch(/internal|fake-key/);
		},
	);

	test("an error code that is a sentence stays out of the log", () => {
		const log = spyOnLog("error");
		const cause = Object.assign(new Error("boom"), {
			code: "password is hunter2",
		});
		const error = new TRPCError({ code: "BAD_GATEWAY", cause });

		logTrpcError({ error, path: "user.me", type: "query" });

		expect(String(log.mock.calls)).not.toContain("hunter2");
	});

	test("a refused call is logged as a warning, with no stack", () => {
		const log = spyOnLog("warn");
		const error = new TRPCError({ code: "UNAUTHORIZED" });

		logTrpcError({ error, path: undefined, type: "unknown" });

		expect(eventsOf(log)).toEqual([
			{
				source: "trpc",
				type: "unknown",
				path: null,
				code: "UNAUTHORIZED",
				error: "TRPCError",
			},
		]);
	});

	test("a path with a line break stays inside one line of the log", () => {
		const log = spyOnLog("warn");
		const path = 'x\n{"source":"trpc","path":"user.me"}';
		const error = new TRPCError({ code: "NOT_FOUND" });

		logTrpcError({ error, path, type: "unknown" });

		expect(log.mock.calls[0][0]).not.toContain("\n");
		expect(eventsOf(log)).toMatchObject([{ path }]);
	});

	test("a long path is cut to 100 characters", () => {
		const log = spyOnLog("warn");
		const error = new TRPCError({ code: "NOT_FOUND" });

		logTrpcError({ error, path: "a".repeat(5000), type: "unknown" });

		expect(eventsOf(log)).toMatchObject([{ path: "a".repeat(100) }]);
	});

	test("a request with 3000 failed calls writes 10 lines and says it stopped", () => {
		const log = spyOnLog("warn");
		const req = new Request("http://app.test/api/trpc/nope");

		logUnknownPaths(3000, req);

		expect(log).toHaveBeenCalledTimes(10);
		expect(eventsOf(log).at(-1)).toMatchObject({ truncated: true });
	});

	test("a crash behind 3000 unknown paths is still logged", () => {
		spyOnLog("warn");
		const log = spyOnLog("error");
		const req = new Request("http://app.test/api/trpc/nope,user.me");
		const error = new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
		logUnknownPaths(3000, req);

		logTrpcError({ error, path: "user.me", type: "query", req });

		expect(eventsOf(log)).toMatchObject([{ path: "user.me" }]);
	});

	test("a thrown object puts neither its name nor its code in the log", () => {
		const log = spyOnLog("error");
		const cause = Object.assign(new Error("boom"), {
			name: "typed@app.test",
			code: "fake_token_9",
		});
		const error = new TRPCError({ code: "INTERNAL_SERVER_ERROR", cause });

		logTrpcError({ error, path: "user.me", type: "query" });

		expect(eventsOf(log)).toMatchObject([{ error: "Error" }]);
		expect(String(log.mock.calls)).not.toMatch(/typed@app|fake_token/);
	});

	test("the failures of another request are logged after one reached its limit", () => {
		const log = spyOnLog("warn");
		logUnknownPaths(3000, new Request("http://app.test/api/trpc/a"));

		logUnknownPaths(1, new Request("http://app.test/api/trpc/b"));

		expect(log).toHaveBeenCalledTimes(11);
	});
});

const router = createTRPCRouter({
	crash: publicProcedure.query(() => {
		throw new Error("connect ECONNREFUSED db.internal:5432");
	}),
	conflict: publicProcedure.query(() => {
		throw new TRPCError({ code: "CONFLICT", message: "Already taken" });
	}),
	signal: publicProcedure.query(() => {
		throw Object.assign(new Error("NEXT_NOT_FOUND"), { digest: "404" });
	}),
});
const caller = createCallerFactory(router)(buildContext(null), {
	onError: reportCallerError,
});

describe("reportCallerError", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	test("a server call that crashes is logged once and throws no internal message", async () => {
		const log = spyOnLog("error");

		const thrown = await caller.crash().catch((error: unknown) => error);

		expect(thrown).toMatchObject({ message: "Internal server error" });
		expect(thrown).not.toHaveProperty("cause.message");
		expect(eventsOf(log)).toMatchObject([{ path: "crash" }]);
	});

	test("a server call keeps the message its procedure wrote", async () => {
		spyOnLog("warn");

		const call = caller.conflict();

		await expect(call).rejects.toMatchObject({ message: "Already taken" });
	});

	test("a signal of Next.js stays the cause of the error a server call throws", async () => {
		spyOnLog("error");

		const call = caller.signal();

		await expect(call).rejects.toMatchObject({ cause: { digest: "404" } });
	});
});
