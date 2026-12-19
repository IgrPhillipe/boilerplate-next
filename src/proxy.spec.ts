import { NextRequest } from "next/server";
import { describe, expect, test } from "vitest";

import { proxy } from "@/proxy";
import { buildTestAuth, signIn } from "@/tests/fixtures/auth";

const callProxy = (path: string, headers?: Headers) =>
	proxy(new NextRequest(`http://app.test${path}`, { headers }));

describe("proxy", () => {
	test("a visitor is redirected to sign-in when opening /dashboard without a session", () => {
		const response = callProxy("/dashboard");

		expect(response.status).toBe(307);
		expect(response.headers.get("location")).toBe("http://app.test/sign-in");
	});

	test("a visitor is redirected to sign-in when opening a page under /dashboard", () => {
		const response = callProxy("/dashboard/settings");

		expect(response.headers.get("location")).toBe("http://app.test/sign-in");
	});

	test("a visitor is redirected to sign-in when no cookie is the session cookie", () => {
		const headers = new Headers({ cookie: "theme=dark" });

		const response = callProxy("/dashboard", headers);

		expect(response.headers.get("location")).toBe("http://app.test/sign-in");
	});

	test("a signed-in user passes through when opening /dashboard", async () => {
		const { headers } = await signIn(buildTestAuth());

		const response = callProxy("/dashboard", headers);

		expect(response.headers.get("x-middleware-next")).toBe("1");
	});

	test("a signed-in user passes through when the cookie has the https prefix", async () => {
		const auth = buildTestAuth({ baseURL: "https://app.test" });
		const { headers } = await signIn(auth);

		const response = callProxy("/dashboard", headers);

		expect(headers.get("cookie")).toMatch(/^__Secure-/);
		expect(response.headers.get("x-middleware-next")).toBe("1");
	});

	test.each(["/", "/sign-in", "/sign-up"])(
		"a visitor passes through when opening %s without a session",
		(path) => {
			const response = callProxy(path);

			expect(response.headers.get("x-middleware-next")).toBe("1");
		},
	);
});
