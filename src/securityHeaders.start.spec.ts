// The headers of next.config.ts, as the built server sends them.
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { SERVER_ENV } from "@/tests/fixtures/env";
import { startServer, stopServers, urlOf } from "@/tests/fixtures/nextStart";

describe("security headers", () => {
	let url: string;

	beforeAll(async () => {
		url = await urlOf(startServer(SERVER_ENV));
	});
	afterAll(stopServers);

	test.each([
		{ kind: "a page", path: "/sign-in" },
		{ kind: "an API route", path: "/api/auth/ok" },
		{ kind: "a static file", path: "/mockServiceWorker.js" },
	])("$kind is served with them", async ({ path }) => {
		const response = await fetch(`${url}${path}`);

		expect(response.status).toBe(200);
		expect(Object.fromEntries(response.headers)).toMatchObject({
			"x-content-type-options": "nosniff",
			"referrer-policy": "strict-origin-when-cross-origin",
			"permissions-policy": "camera=(), microphone=(), geolocation=()",
			"content-security-policy":
				"frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
			"strict-transport-security": "max-age=31536000",
		});
		expect(response.headers.has("x-powered-by")).toBe(false);
	});
});
