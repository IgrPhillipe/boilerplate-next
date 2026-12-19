import { describe, expect, test } from "vitest";

import { isValidDate } from "./dateRegexp";

describe("isValidDate", () => {
	test.each(["15/01/2026", "29/02/2028", "31/12/1999"])(
		"%s is a valid date",
		(value) => {
			const valid = isValidDate(value);

			expect(valid).toBe(true);
		},
	);

	test.each([
		["29/02/2027", "a day the month does not have"],
		["31/04/2026", "a day the month does not have"],
		["15/13/2026", "a month past 12"],
		["2026-01-15", "another format"],
		["15/01/1800", "a year before 1900"],
		["", "nothing"],
	])("%s is not a valid date: %s", (value) => {
		const valid = isValidDate(value);

		expect(valid).toBe(false);
	});
});
