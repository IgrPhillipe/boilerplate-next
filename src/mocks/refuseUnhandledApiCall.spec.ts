import { setupServer } from "msw/node";
import {
	afterAll,
	afterEach,
	beforeAll,
	describe,
	expect,
	test,
	vi,
} from "vitest";

import { refuseUnhandledApiCall } from "./refuseUnhandledApiCall";

// Nothing listens on port 65535: a call that is let through rejects.
const ORIGIN = "http://127.0.0.1:65535";

vi.mock("@/config", () => ({
	AppConfig: { API_URL: "http://127.0.0.1:65535/api" },
}));

// The page's address, which a browser gives the callback.
const APP = "http://127.0.0.1:65534";
vi.stubGlobal("window", { location: new URL(`${APP}/dashboard`) });

const server = setupServer();
/** What the callback returned to MSW, call by call. */
const outcomes: unknown[] = [];

beforeAll(() =>
	server.listen({
		onUnhandledFrame: (unhandled) => {
			const outcome = refuseUnhandledApiCall(unhandled);
			outcomes.push(outcome);
			return outcome;
		},
	}),
);
afterEach(() => {
	outcomes.length = 0;
	vi.restoreAllMocks();
});
afterAll(() => server.close());

describe("refuseUnhandledApiCall", () => {
	test("a call to the API with no handler is logged and answered 501", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
		const url = `${ORIGIN}/api/accounts/1/close`;

		const response = await fetch(url, { method: "POST" });

		expect(response.status).toBe(501);
		expect(await response.json()).toMatchObject({
			message: `No mock handler for POST ${url}`,
		});
		expect(log).toHaveBeenCalledTimes(1);
	});

	test("the callback rejects with the answer, so MSW never lets the call through", async () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);

		await fetch(`${ORIGIN}/api/accounts`);

		await expect(outcomes[0]).rejects.toMatchObject({ status: 501 });
	});

	test("a call to the app's /api with no handler is answered 501", async () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);

		const response = await fetch(`${APP}/api/things`);

		expect(response.status).toBe(501);
	});

	test.each([
		{ url: `${ORIGIN}/_next/static/chunk.js` },
		{ url: `${APP}/api/auth/get-session` },
		{ url: `${APP}/api/trpc/user.me` },
	])("a request for $url is let through", async ({ url }) => {
		const request = fetch(url);

		await expect(request).rejects.toThrow("fetch failed");
	});

	test("a WebSocket connection is let through", () => {
		type Unhandled = Parameters<typeof refuseUnhandledApiCall>[0];
		const defaults = { warn: vi.fn(), error: vi.fn() };
		const frame = { protocol: "ws" } as unknown as Unhandled["frame"];

		void refuseUnhandledApiCall({ frame, defaults });

		expect(defaults.error).not.toHaveBeenCalled();
	});
});
