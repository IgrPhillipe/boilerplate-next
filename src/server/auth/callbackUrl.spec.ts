import { describe, expect, test } from "vitest";

import { safeCallbackUrl, signInPath } from "@/server/auth/callbackUrl";

const REFUSED = [
	// Another origin
	"https://evil.example",
	"https://evil.example/dashboard",
	"HTTPS://evil.example",
	"https:evil.example",
	"https:/evil.example",
	"//evil.example",
	"//evil.example/dashboard",
	"///evil.example",
	"//app.invalid/dashboard",
	"//[",
	"/\\evil.example",
	"\\\\evil.example",
	"\\/evil.example",
	"/dashboard\\..\\\\evil.example",
	// Another scheme
	"javascript:alert(1)",
	"data:text/html,<h1>hi</h1>",
	// Encoded once, twice or more
	"%2F%2Fevil.example",
	"/%2Fevil.example",
	"/%2f%2fevil.example",
	"/%5Cevil.example",
	"/%5c%5cevil.example",
	"%252F%252Fevil.example",
	"/%252Fevil.example",
	"/%255Cevil.example",
	"/%25252Fevil.example",
	"/%25%32%66evil.example",
	"/100%25/%255Cevil.example",
	"https%3A%2F%2Fevil.example",
	// Dot segments that leave two slashes at the start
	"/.//evil.example",
	"/dashboard/..//evil.example",
	"/dashboard/%2e%2e//evil.example",
	// Control characters and spaces
	"/\t/evil.example",
	"/\n/evil.example",
	"/\r\n/evil.example",
	"/\0/evil.example",
	"/dashboard\r\nSet-Cookie: a=b",
	"/dashboard?q=a\nb",
	"/dashboard#\t",
	"\t/dashboard",
	"/%09/evil.example",
	"/%0d%0a/evil.example",
	"/%250a/evil.example",
	" /dashboard",
	" //evil.example",
	"\u00a0/dashboard",
	// Userinfo
	"https://app.test@evil.example",
	"//app.test@evil.example",
	"@evil.example",
	// No path of the app
	"",
	"dashboard",
	"?tab=1",
	"/%E0%A4%A",
	`/${"a".repeat(2000)}`,
	// Back to where signing in starts, or to the API
	"/sign-in",
	"/sign-in/",
	"/Sign-In",
	"/sign-in?callbackUrl=/dashboard",
	"/dashboard/../sign-in",
	"/%73ign-in",
	"/sign-up",
	"/api/auth/error",
];

const ACCEPTED = [
	"/dashboard",
	"/dashboard/x",
	"/dashboard?tab=2&sort=name",
	"/dashboard?next=https%3A%2F%2Fexample.test%2F",
	"/dashboard?q=a%0Ab",
	"/dashboard#details",
	"/dashboard/100%25",
	"/dashboard/caf%C3%A9",
	"/dashboard/a%2Fb",
	"/sign-in-help",
	"/apis",
	"/@evil.example",
];

describe("safeCallbackUrl", () => {
	test.each(REFUSED.map((value) => ({ value, shown: JSON.stringify(value) })))(
		"the visitor goes to / when the callback is $shown",
		({ value }) => {
			const target = safeCallbackUrl(value);

			expect(target).toBe("/");
		},
	);

	test.each([
		undefined,
		null,
		7,
		["/dashboard", "https://evil.example"],
		["/dashboard"],
		{ toString: () => "/dashboard" },
	])("the visitor goes to / when the callback is %o, not a string", (value) => {
		const target = safeCallbackUrl(value);

		expect(target).toBe("/");
	});

	test.each(ACCEPTED)(
		"the visitor goes to %s when it is asked for",
		(value) => {
			const target = safeCallbackUrl(value);

			expect(target).toBe(value);
		},
	);

	test.each([
		{ value: "/dashboard/./x/../y", normalized: "/dashboard/y" },
		{ value: "/dashboard?q=a b", normalized: "/dashboard?q=a%20b" },
		{ value: "/dashboard/café", normalized: "/dashboard/caf%C3%A9" },
	])(
		"$value is returned normalized, as $normalized",
		({ value, normalized }) => {
			const target = safeCallbackUrl(value);

			expect(target).toBe(normalized);
		},
	);
});

describe("signInPath", () => {
	test("sign-in carries the page and its query string when one was asked for", () => {
		const path = signInPath("/dashboard?tab=2&sort=name");

		expect(path).toBe(
			"/sign-in?callbackUrl=%2Fdashboard%3Ftab%3D2%26sort%3Dname",
		);
	});

	test.each([undefined, "/", "https://evil.example", "/sign-in"])(
		"sign-in carries no callback when the page asked for is %s",
		(requested) => {
			const path = signInPath(requested);

			expect(path).toBe("/sign-in");
		},
	);
});
