import { describe, expect, test } from "vitest";

import { isValidCPF } from "./cpfRegexp";

describe("isValidCPF", () => {
	test("a formatted CPF with correct check digits is valid", () => {
		const valid = isValidCPF("000.000.009-49");

		expect(valid).toBe(true);
	});

	test.each([
		["has wrong check digits", "000.000.009-48"],
		["repeats one digit", "111.111.111-11"],
		["has no punctuation", "00000000949"],
		["is too short", "000.000.009"],
		["is empty", ""],
	])("a CPF that %s is invalid", (_reason, value) => {
		const valid = isValidCPF(value);

		expect(valid).toBe(false);
	});

	test.each([
		["first", "000.000.006-04"],
		["second", "000.000.018-30"],
	])("a CPF whose %s check digit is 10 counts it as 0", (_digit, value) => {
		const valid = isValidCPF(value);

		expect(valid).toBe(true);
	});
});
