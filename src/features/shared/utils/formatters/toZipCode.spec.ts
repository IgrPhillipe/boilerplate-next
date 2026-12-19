import { describe, expect, test } from "vitest";

import { toZipCode } from "./toZipCode";

describe("toZipCode", () => {
	test.each([
		["01310100", "01310-100"],
		["0131", "0131"],
		[undefined, "-"],
	])("%j shows as %s", (value, expected) => {
		const shown = toZipCode(value);

		expect(shown).toBe(expected);
	});
});
