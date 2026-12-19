import { describe, expect, test } from "vitest";

import { isValidCNPJ } from "./cnpjRegexp";

describe("isValidCNPJ", () => {
	test("a formatted CNPJ with correct check digits is valid", () => {
		const valid = isValidCNPJ("11.222.333/0001-81");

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
		["has a wrong first check digit", "11.222.333/0001-91"],
		["has a wrong second check digit", "11.222.333/0001-82"],
		["repeats one digit", "11.111.111/1111-11"],
		["has no punctuation", "11222333000181"],
		["is empty", ""],
	])("a CNPJ that %s is invalid", (_reason, value) => {
		const valid = isValidCNPJ(value);

		expect(valid).toBe(false);
	});
});
