import { describe, expect, test } from "vitest";

import { isValidCPF } from "./cpfRegexp";

describe("isValidCPF", () => {
	test.each([
		{ input: "741.852.963-55", expected: true, why: "right check digits" },
		{ input: "74185296355", expected: true, why: "no mask" },
		{ input: "741.852.963-56", expected: false, why: "a wrong digit" },
		{ input: "111.111.111-11", expected: false, why: "one repeated digit" },
	])("$input answers $expected for $why", ({ input, expected }) => {
		const valid = isValidCPF(input);

		expect(valid).toBe(expected);
	});
});
