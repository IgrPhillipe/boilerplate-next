import { describe, expect, test } from "vitest";

import { isValidPhone } from "./phoneRegexp";

describe("isValidPhone", () => {
	test.each([
		["(11) 91234-5678", "a mobile number"],
		["(11) 1234-5678", "a landline number"],
		["(11)91234-5678", "a number without the space"],
	])("%j is valid when it is %s", (input) => {
		const valid = isValidPhone(input);

		expect(valid).toBe(true);
	});

	test.each([
		["11912345678", "no mask"],
		["(11) 123-45678", "the dash in the wrong place"],
		["(1) 91234-5678", "a one-digit area code"],
		["", "nothing"],
	])("%j is invalid when it has %s", (input) => {
		const valid = isValidPhone(input);

		expect(valid).toBe(false);
	});
});
