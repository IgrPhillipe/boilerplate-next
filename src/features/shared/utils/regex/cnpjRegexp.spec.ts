import { describe, expect, test } from "vitest";

import { isValidCNPJ } from "./cnpjRegexp";

describe("isValidCNPJ", () => {
	test("a formatted CNPJ with correct check digits is valid", () => {
		const valid = isValidCNPJ("47.385.216/0001-86");

		expect(valid).toBe(true);
	});

	test.each([
		["first", "00.000.007/0001-03"],
		["second", "00.000.002/0001-80"],
	])("a CNPJ whose %s remainder is below 2 gets a 0 digit", (_digit, value) => {
		const valid = isValidCNPJ(value);

		expect(valid).toBe(true);
	});

	test.each([
		["has a wrong first check digit", "47.385.216/0001-96"],
		["has a wrong second check digit", "47.385.216/0001-87"],
		["repeats one digit", "11.111.111/1111-11"],
		["has no punctuation", "47385216000186"],
		["is empty", ""],
	])("a CNPJ that %s is invalid", (_reason, value) => {
		const valid = isValidCNPJ(value);

		expect(valid).toBe(false);
	});
});
