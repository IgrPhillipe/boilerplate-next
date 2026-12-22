import { delay, HttpResponse, http as mock } from "msw";
import { setupServer } from "msw/node";
import {
	afterAll,
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	test,
	vi,
} from "vitest";

import { getQueryClient } from "@/lib/getQueryClient";
import { http } from "@/lib/http";
import { gapsOf, settle } from "@/tests/fixtures/retry";

const URL_OF_THINGS = "https://api.example.test/things";
const api = http.extend({ prefix: "https://api.example.test" });

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

/** Answers every call with `response` and records when each one came. */
const answer = (response: () => Response) => {
	const calls: number[] = [];
	server.use(
		mock.all(URL_OF_THINGS, () => {
			calls.push(Date.now());
			return response();
		}),
	);
	return calls;
};

const failure = (status: number, headers: Record<string, string> = {}) =>
	answer(() => new HttpResponse(null, { status, headers }));

beforeEach(() => {
	vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
});

afterEach(() => {
	server.resetHandlers();
});

describe("http", () => {
	test.each([408, 429, 500, 502, 503, 504])(
		"a GET answered %i is sent 3 times",
		async (status) => {
			const calls = failure(status);

			const { error } = await settle(api.get("things").json());

			expect(error).toMatchObject({ response: { status } });
			expect(calls).toHaveLength(3);
		},
	);

	test.each([400, 401, 403, 404, 409, 413, 422, 501])(
		"a GET answered %i is sent once",
		async (status) => {
			const calls = failure(status);

			await settle(api.get("things").json());

			expect(calls).toHaveLength(1);
		},
	);

	test("a GET that fails on the network is sent 3 times", async () => {
		const calls = answer(() => HttpResponse.error());

		await settle(api.get("things").json());

		expect(calls).toHaveLength(3);
	});

	test("a GET that times out is sent once", async () => {
		const calls: number[] = [];
		server.use(
			mock.all(URL_OF_THINGS, () => {
				calls.push(Date.now());
				return delay("infinite");
			}),
		);

		const { error } = await settle(api.get("things").json());

		expect(error).toMatchObject({ name: "TimeoutError" });
		expect(calls).toHaveLength(1);
	});

	test("a GET answered 413 with a Retry-After is sent once", async () => {
		const calls = failure(413, { "Retry-After": "1" });

		await settle(api.get("things").json());

		expect(calls).toHaveLength(1);
	});

	test.each(["post", "put", "patch", "delete"] as const)(
		"a %s is sent once, even when answered 503",
		async (method) => {
			const calls = failure(503, { "Retry-After": "1" });

			await settle(api[method]("things").json());

			expect(calls).toHaveLength(1);
		},
	);

	test.each([408, 500, 503])(
		"the retries of a %i wait what Retry-After says",
		async (status) => {
			const calls = failure(status, { "Retry-After": "2" });

			await settle(api.get("things").json());

			expect(gapsOf(calls)).toEqual([2000, 2000]);
		},
	);

	test("a Retry-After above 5 seconds is cut to 5 seconds", async () => {
		const calls = failure(503, { "Retry-After": "3600" });

		await settle(api.get("things").json());

		expect(gapsOf(calls)).toEqual([5000, 5000]);
	});
});

describe("a call made by http inside a query", () => {
	test("the request is retried by ky alone, so it is sent 3 times and not 9", async () => {
		const calls = failure(503);
		const queryClient = getQueryClient();

		await settle(
			queryClient.fetchQuery({
				queryKey: ["things"],
				queryFn: () => api.get("things").json(),
			}),
		);

		expect(calls).toHaveLength(3);
	});
});

describe("with API mocking on", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	test("a browser call leaves only after the mock worker is ready", async () => {
		vi.stubEnv("NEXT_PUBLIC_API_MOCKING", "on");
		vi.stubGlobal("window", {});
		vi.resetModules();
		const { http: client } = await import("@/lib/http");
		const { markMocksReady } = await import("@/mocks/ready");
		const calls = answer(() => HttpResponse.json({}));

		const call = client.extend({ prefix: URL_OF_THINGS }).get("").json();
		await vi.advanceTimersByTimeAsync(1000);
		const sentWhileStarting = calls.length;
		markMocksReady();
		await settle(call);

		expect(sentWhileStarting).toBe(0);
		expect(calls).toHaveLength(1);
	});

	test("a call goes on with a warning when the worker never answers", async () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
		vi.stubEnv("NEXT_PUBLIC_API_MOCKING", "on");
		vi.stubGlobal("window", {});
		vi.resetModules();
		const { http: client } = await import("@/lib/http");
		const calls = answer(() => HttpResponse.json({}));

		await settle(client.extend({ prefix: URL_OF_THINGS }).get("").json());

		expect(calls).toHaveLength(1);
		expect(warn).toHaveBeenCalledOnce();
		warn.mockRestore();
	});
});
