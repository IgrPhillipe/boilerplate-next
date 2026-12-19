import { describe, expect, test } from "vitest";

import { isValidEmail } from "./emailRegexp";

describe("isValidEmail", () => {
	test("an address is valid when it has a local part, an @ and a dotted domain", () => {
		const valid = isValidEmail("ana@example.test");

		expect(valid).toBe(true);
	});

	test.each([
		["ana", "no @"],
		["ana@example", "a domain without a dot"],
		["@example.test", "no local part"],
		["ana @example.test", "a space"],
		["", "nothing"],
	])("%j is invalid when it has %s", (input) => {
		const valid = isValidEmail(input);

		expect(valid).toBe(false);
	});
});
