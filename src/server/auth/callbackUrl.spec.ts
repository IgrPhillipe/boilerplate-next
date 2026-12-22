import { expect, test } from "vitest";

import { safeCallbackUrl, signInPath } from "@/server/auth/callbackUrl";

test.each([
	"https://evil.example",
	"javascript:alert(1)",
	"//evil.example",
	"/\\evil.example",
	"/.//evil.example",
	"/dashboard/%2e%2e//evil.example",
	"/\t/evil.example",
	"/dashboard\r\nSet-Cookie: a=b",
	"/dashboard?q=a\nb",
	" /dashboard",
	"@evil.example",
	"",
	undefined,
	["/dashboard"],
	"/sign-in?callbackUrl=/dashboard",
	"/dashboard/../sign-in",
	"/api/auth/error",
])("the callback %j is refused", (value) => {
	const result = safeCallbackUrl(value);

	expect(result).toBe("/");
});

test.each([
	{ value: "/dashboard?next=https://example.test/#top" },
	{ value: "/dashboard/100%25" },
	{ value: "/dashboard/../settings", path: "/settings" },
	{ value: "/%2F%5Cevil.example" },
])("the callback $value stays on the app", ({ value, path = value }) => {
	const result = safeCallbackUrl(value);

	expect(result).toBe(path);
	expect(new URL(result, "http://app.test").origin).toBe("http://app.test");
});

test("the sign-in link leaves out a callback that is refused", () => {
	const link = signInPath("//evil.example");

	expect(link).toBe("/sign-in");
});
