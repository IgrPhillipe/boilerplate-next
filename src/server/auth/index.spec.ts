import { describe, expect, test } from "vitest";

import { GITHUB_SIGN_IN } from "@/server/auth";

describe("auth", () => {
	test("sign-in with GitHub is not offered when the environment has no GitHub app", () => {
		const offered = GITHUB_SIGN_IN;

		expect(offered).toBe(false);
	});
});
