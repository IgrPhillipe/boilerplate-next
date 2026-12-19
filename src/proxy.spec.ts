import { NextRequest } from "next/server";
import { describe, expect, test } from "vitest";

import proxy from "@/proxy";
import { buildSessionCookie } from "@/tests/fixtures/session";

const callProxy = (path: string, headers: Record<string, string> = {}) =>
	proxy(new NextRequest(`http://app.test${path}`, { headers }), {} as never);

describe("proxy", () => {
	test("a visitor is redirected to sign-in when opening /dashboard without a session", async () => {
		const response = await callProxy("/dashboard");

		expect(response?.status).toBe(307);
		expect(response?.headers.get("location")).toBe("http://app.test/sign-in");
	});

	test("a visitor is redirected to sign-in when opening a page under /dashboard", async () => {
		const response = await callProxy("/dashboard/settings");

		expect(response?.headers.get("location")).toBe("http://app.test/sign-in");
	});

	test("a visitor is redirected to sign-in when the session cookie is signed with another secret", async () => {
		const cookie = await buildSessionCookie({
			secret: "another-fake-secret-0123456789012",
		});

		const response = await callProxy("/dashboard", { cookie });

		expect(response?.headers.get("location")).toBe("http://app.test/sign-in");
	});

	test("a visitor is redirected to sign-in when the session cookie has expired", async () => {
		const cookie = await buildSessionCookie({ maxAge: -60 });

		const response = await callProxy("/dashboard", { cookie });

		expect(response?.headers.get("location")).toBe("http://app.test/sign-in");
	});

	test("a signed-in user passes through when opening /dashboard", async () => {
		const cookie = await buildSessionCookie();

		const response = await callProxy("/dashboard", { cookie });

		expect(response?.headers.get("x-middleware-next")).toBe("1");
	});

	test.each(["/", "/sign-in", "/sign-up"])(
		"a visitor passes through when opening %s without a session",
		async (path) => {
			const response = await callProxy(path);

			expect(response?.headers.get("x-middleware-next")).toBe("1");
		},
	);
});
