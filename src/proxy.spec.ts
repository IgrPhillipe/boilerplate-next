import { unstable_doesMiddlewareMatch as doesProxyMatch } from "next/experimental/testing/server";
import { NextRequest, NextResponse } from "next/server";
import { describe, expect, test } from "vitest";

import { config, proxy } from "@/proxy";
import { buildTestAuth, signIn } from "@/tests/fixtures/auth";

/** What Next.js does with a request: the proxy answers it only when the matcher does. */
const request = (path: string, headers?: Headers) =>
	doesProxyMatch({ config, url: path })
		? proxy(new NextRequest(`http://app.test${path}`, { headers }))
		: NextResponse.next();

/** The page `requireSession()` is told about, in the header Next.js passes on. */
const requestedPathOf = (response: NextResponse) =>
	response.headers.get("x-middleware-request-x-requested-path");

describe("proxy", () => {
	test.each([
		{
			path: "/dashboard",
			location: "http://app.test/sign-in?callbackUrl=%2Fdashboard",
		},
		{
			path: "/dashboard/x",
			location: "http://app.test/sign-in?callbackUrl=%2Fdashboard%2Fx",
		},
		{
			path: "/dashboard/x/y?tab=2&sort=name",
			location:
				"http://app.test/sign-in?callbackUrl=%2Fdashboard%2Fx%2Fy%3Ftab%3D2%26sort%3Dname",
		},
	])(
		"a visitor is redirected to sign-in, with the way back, when opening $path without a session",
		({ path, location }) => {
			const response = request(path);

			expect(response.status).toBe(307);
			expect(response.headers.get("location")).toBe(location);
		},
	);

	test("a visitor is redirected to sign-in when no cookie is the session cookie", () => {
		const headers = new Headers({ cookie: "theme=dark" });

		const response = request("/dashboard", headers);

		expect(response.headers.get("location")).toBe(
			"http://app.test/sign-in?callbackUrl=%2Fdashboard",
		);
	});

	test("the way back is left out when the page asked for hides another host", () => {
		const response = request("/dashboard/%2F%2Fevil.example");

		expect(response.headers.get("location")).toBe("http://app.test/sign-in");
	});

	test("a signed-in user passes through when opening /dashboard", async () => {
		const { headers } = await signIn(buildTestAuth());

		const response = request("/dashboard", headers);

		expect(response.headers.get("x-middleware-next")).toBe("1");
	});

	test("a signed-in user passes through when the cookie has the https prefix", async () => {
		const auth = buildTestAuth({ baseURL: "https://app.test" });
		const { headers } = await signIn(auth);

		const response = request("/dashboard", headers);

		expect(headers.get("cookie")).toMatch(/^__Secure-/);
		expect(response.headers.get("x-middleware-next")).toBe("1");
	});

	test("the page asked for replaces the one the request claims when it passes through", async () => {
		const { headers } = await signIn(buildTestAuth());
		headers.set("x-requested-path", "/somewhere-else");

		const response = request("/dashboard?tab=2", headers);

		expect(requestedPathOf(response)).toBe("/dashboard?tab=2");
	});

	test.each(["/", "/sign-in", "/sign-up", "/dashboardx", "/dashboard-old/x"])(
		"a visitor passes through when opening %s without a session",
		(path) => {
			const response = request(path);

			expect(response.headers.get("x-middleware-next")).toBe("1");
		},
	);
});
