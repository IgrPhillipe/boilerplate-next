import { describe, expect, test } from "vitest";

import { isValidCNPJ } from "./cnpjRegexp";

describe("isValidCNPJ", () => {
	test("a CNPJ is valid when its check digits are right", () => {
		const valid = isValidCNPJ("47.385.216/0001-86");

		expect(valid).toBe(true);
	});

	test.each([
		["47.385.216/0014-09", "first"],
		["47.385.216/0021-20", "second"],
	])(
		"%j is valid when the remainder is below 2 and the %s check digit is 0",
		(input) => {
			const valid = isValidCNPJ(input);

			expect(valid).toBe(true);
		},
	);

	test.each([
		["47.385.216/0001-96", "a wrong first check digit"],
		["47.385.216/0001-87", "a wrong second check digit"],
		["11.111.111/1111-11", "one repeated digit"],
		["47385216000186", "no punctuation"],
		["47.385.216/0001", "missing digits"],
		["", "nothing"],
	])("%j is invalid when it has %s", (input) => {
		const valid = isValidCNPJ(input);

		expect(valid).toBe(false);
	});
});
