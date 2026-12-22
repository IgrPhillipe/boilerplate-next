import { describe, expect, test, vi } from "vitest";

import { getAuth, getSession, isGitHubSignInOffered } from "@/server/auth";

vi.mock("next/headers", () => ({
	headers: () => Promise.resolve(new Headers()),
}));

describe("auth", () => {
	test("sign-in with GitHub is not offered when the environment has no GitHub app", () => {
		const offered = isGitHubSignInOffered();

		expect(offered).toBe(false);
	});

	test("every caller gets the same instance", () => {
		const first = getAuth();

		const second = getAuth();

		expect(second).toBe(first);
	});

	test("the app's session is null when the request has no cookie", async () => {
		const session = await getSession();

		expect(session).toBeNull();
	});
});
