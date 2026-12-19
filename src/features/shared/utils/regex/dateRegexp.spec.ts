import { describe, expect, test } from "vitest";

import { isValidDate } from "./dateRegexp";

describe("isValidDate", () => {
	test.each([
		["15/01/2026", "an ordinary day"],
		["29/02/2028", "a leap day in a leap year"],
		["31/12/1999", "the last day of a year"],
	])("%j is valid when it is %s", (input) => {
		const valid = isValidDate(input);

		expect(valid).toBe(true);
	});

	test.each([
		["29/02/2027", "a leap day outside a leap year"],
		["31/04/2026", "a day the month doesn't have"],
		["15/13/2026", "a month past 12"],
		["2026-01-15", "an ISO date"],
		["15/01/1800", "a year before 1900"],
		["", "empty"],
	])("%j is invalid when it is %s", (input) => {
		const valid = isValidDate(input);

		expect(valid).toBe(false);
	});
});
