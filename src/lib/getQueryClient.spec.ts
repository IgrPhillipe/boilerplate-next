import { MutationObserver } from "@tanstack/react-query";
import { createTRPCClient } from "@trpc/client";
import { TRPCError } from "@trpc/server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { HTTPError } from "ky";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { getQueryClient } from "@/lib/getQueryClient";
import { buildTrpcLink } from "@/lib/trpcLink";
import { createTRPCRouter, publicProcedure } from "@/server/trpc";
import type { AppRouter } from "@/server/trpc/routers/app";
import { gapsOf, settle } from "@/tests/fixtures/retry";
import { buildContext } from "@/tests/fixtures/session";

type ErrorCode = TRPCError["code"];

/** A client of the app's link whose requests are answered by `answer`. */
const buildClient = (answer: (request: Request) => Promise<Response>) => {
	const calls: number[] = [];
	const link = buildTrpcLink({
		fetch: (input, init) => {
			calls.push(Date.now());
			return answer(new Request(input, init));
		},
	});
	// The procedures here are the test's own, so the client is untyped.
	const client = createTRPCClient<AppRouter>({ links: [link] }) as unknown as {
		[path: string]: {
			query: () => Promise<unknown>;
			mutate: () => Promise<unknown>;
		};
	};
	return { client, calls };
};

/** Serves procedures that fail with `code`, through tRPC's own fetch adapter. */
const externalError = () =>
	new HTTPError(
		new Response(null, { status: 503 }),
		new Request("https://api.example.test"),
		{} as never,
	);

const serving =
	(code: ErrorCode, headers: Record<string, string> = {}) =>
	(request: Request) => {
		const fail = publicProcedure.query(() => {
			throw new TRPCError({ code });
		});
		const router = createTRPCRouter({
			fail,
			ok: publicProcedure.query(() => "fine"),
			external: publicProcedure.query(() => {
				throw externalError();
			}),
			gateway: publicProcedure.query(() => {
				throw new TRPCError({ code: "BAD_GATEWAY", cause: externalError() });
			}),
			wrapped: publicProcedure.query(() => {
				throw new Error("billing failed", { cause: externalError() });
			}),
			write: publicProcedure.mutation(() => {
				throw new TRPCError({ code });
			}),
		});
		return fetchRequestHandler({
			endpoint: "/api/trpc",
			req: request,
			router,
			createContext: () => buildContext(null),
			responseMeta: () => ({ headers }),
		});
	};

/** A 200 whose connection drops before the body ends. */
const cutResponse = () =>
	new Response(
		new ReadableStream({
			pull: (stream) => stream.error(new TypeError("terminated")),
		}),
		{ headers: { "content-type": "application/json" } },
	);

const runQuery = (queryFn: () => Promise<unknown>, key = "key") =>
	getQueryClient().fetchQuery({ queryKey: [key], queryFn });

beforeEach(() => {
	vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe("tRPC queries", () => {
	test.each<[number, ErrorCode]>([
		[408, "TIMEOUT"],
		[429, "TOO_MANY_REQUESTS"],
		[500, "INTERNAL_SERVER_ERROR"],
		[502, "BAD_GATEWAY"],
		[503, "SERVICE_UNAVAILABLE"],
		[504, "GATEWAY_TIMEOUT"],
	])("a query answered %i is sent 3 times", async (status, code) => {
		const { client, calls } = buildClient(serving(code));

		const { error } = await settle(runQuery(() => client.fail.query()));

		expect(error).toMatchObject({ data: { httpStatus: status } });
		expect(calls).toHaveLength(3);
	});

	test.each<[number, ErrorCode]>([
		[400, "BAD_REQUEST"],
		[401, "UNAUTHORIZED"],
		[403, "FORBIDDEN"],
		[404, "NOT_FOUND"],
		[409, "CONFLICT"],
		[501, "NOT_IMPLEMENTED"],
	])("a query answered %i is sent once", async (_, code) => {
		const { client, calls } = buildClient(serving(code));

		await settle(runQuery(() => client.fail.query()));

		expect(calls).toHaveLength(1);
	});

	test("a query that fails on the network is sent 3 times", async () => {
		const { client, calls } = buildClient(() =>
			Promise.reject(new TypeError("fetch failed")),
		);

		await settle(runQuery(() => client.fail.query()));

		expect(calls).toHaveLength(3);
	});

	test("a query whose response is cut while its body is read is sent 3 times", async () => {
		const { client, calls } = buildClient(() => Promise.resolve(cutResponse()));

		await settle(runQuery(() => client.fail.query()));

		expect(calls).toHaveLength(3);
	});

	test("an aborted request is sent once", async () => {
		const abort = new DOMException("aborted", "AbortError");
		const { client, calls } = buildClient(() => Promise.reject(abort));

		await settle(runQuery(() => client.fail.query()));

		expect(calls).toHaveLength(1);
	});

	test("the app's link sends through the global fetch", async () => {
		const send = vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
			serving("NOT_FOUND")(new Request(input, init)),
		);
		vi.stubGlobal("fetch", send);
		const client = createTRPCClient<AppRouter>({ links: [buildTrpcLink()] });

		await settle(client.user.me.query());
		vi.unstubAllGlobals();

		expect(send).toHaveBeenCalledOnce();
	});

	test.each([
		{ status: 502, sent: 3 },
		{ status: 503, sent: 3 },
		{ status: 404, sent: 1 },
	])(
		"a query answered $status by something in front of the app is sent $sent times",
		async ({ status, sent }) => {
			const headers = { "content-type": "text/html" };
			const { client, calls } = buildClient(() =>
				Promise.resolve(new Response("<h1>error</h1>", { status, headers })),
			);

			await settle(runQuery(() => client.fail.query()));

			expect(calls).toHaveLength(sent);
		},
	);

	test.each([
		{ status: 502, body: '{"message":"Bad Gateway"}' },
		{ status: 503, body: "null" },
		{ status: 503, body: "" },
		{ status: 503, body: "[]" },
		{ status: 502, body: '{"error":{"code":502,"message":"Bad Gateway"}}' },
		{ status: 502, body: '{"success":false,"result":null}' },
	])(
		"a query answered $status with the JSON '$body' of a gateway is sent 3 times",
		async ({ status, body }) => {
			const headers = { "content-type": "application/json" };
			const { client, calls } = buildClient(() =>
				Promise.resolve(new Response(body, { status, headers })),
			);

			await settle(runQuery(() => client.fail.query()));

			expect(calls).toHaveLength(3);
		},
	);

	test("only the failed call of a batch is sent again", async () => {
		const urls: string[] = [];
		const serve = serving("SERVICE_UNAVAILABLE");
		const { client } = buildClient((request) => {
			urls.push(new URL(request.url).pathname);
			return serve(request);
		});

		await settle(
			Promise.all([
				runQuery(() => client.ok.query(), "ok"),
				runQuery(() => client.fail.query(), "fail"),
			]),
		);

		expect(urls).toEqual([
			"/api/trpc/ok,fail",
			"/api/trpc/fail",
			"/api/trpc/fail",
		]);
	});

	test.each([
		{ header: "2", wait: 2000 },
		{ header: "3600", wait: 5000 },
		{ header: "Thu, 15 Jan 2026 15:00:04 GMT", wait: 4000 },
		{ header: "soon", wait: 1000 },
		{ header: "1.5", wait: 1000 },
		{ header: "-5", wait: 1000 },
		{ header: "3, 4", wait: 1000 },
		{ header: "Try 5", wait: 1000 },
	])(
		'the first retry after Retry-After "$header" waits $wait ms',
		async ({ header, wait }) => {
			const { client, calls } = buildClient(
				serving("TOO_MANY_REQUESTS", { "Retry-After": header }),
			);

			await settle(runQuery(() => client.fail.query()));

			expect(gapsOf(calls)[0]).toBe(wait);
		},
	);

	test.each(["external", "gateway", "wrapped"])(
		'a query whose "%s" procedure already retried an external API is sent once',
		async (path) => {
			const { client, calls } = buildClient(serving("BAD_REQUEST"));

			await settle(runQuery(() => client[path].query()));

			expect(calls).toHaveLength(1);
		},
	);

	test("a 500 reaches the client without the original message", async () => {
		const { client } = buildClient((request) =>
			fetchRequestHandler({
				endpoint: "/api/trpc",
				req: request,
				router: createTRPCRouter({
					fail: publicProcedure.query(() => {
						throw new Error("password authentication failed for db-user");
					}),
				}),
				createContext: () => buildContext(null),
			}),
		);

		const { error } = await settle(runQuery(() => client.fail.query()));

		expect(error).toMatchObject({ message: "Internal server error" });
		expect(JSON.stringify(error)).not.toContain("db-user");
	});
});

describe("mutations", () => {
	test("a mutation is sent once, even when answered 503", async () => {
		const { client, calls } = buildClient(serving("SERVICE_UNAVAILABLE"));
		const mutation = new MutationObserver(getQueryClient(), {
			mutationFn: () => client.write.mutate(),
		});

		const { error } = await settle(mutation.mutate());

		expect(error).toMatchObject({ data: { httpStatus: 503 } });
		expect(calls).toHaveLength(1);
	});

	test("a mutation whose response is cut is sent once", async () => {
		const { client, calls } = buildClient(() => Promise.resolve(cutResponse()));
		const mutation = new MutationObserver(getQueryClient(), {
			mutationFn: () => client.write.mutate(),
		});

		await settle(mutation.mutate());

		expect(calls).toHaveLength(1);
	});
});
