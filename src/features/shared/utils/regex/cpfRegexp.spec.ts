import { describe, expect, test } from "vitest";

import { isValidCPF } from "./cpfRegexp";

describe("isValidCPF", () => {
	test("a CPF is valid when its check digits are right", () => {
		const valid = isValidCPF("741.852.963-55");

		expect(valid).toBe(true);
	});

	test.each([
		["741.852.966-06", "first"],
		["741.852.968-60", "second"],
	])(
		"%j is valid when the remainder is 10 and the %s check digit is 0",
		(input) => {
			const valid = isValidCPF(input);

			expect(valid).toBe(true);
		},
	);

	test.each([
		["741.852.966-16", "first"],
		["741.852.968-61", "second"],
	])(
		"%j is invalid when the remainder is 10 and the %s check digit isn't 0",
		(input) => {
			const valid = isValidCPF(input);

			expect(valid).toBe(false);
		},
	);

	test.each([
		["741.852.963-56", "a wrong check digit"],
		["74185296363", "a wrong first check digit"],
		["111.111.111-11", "one repeated digit"],
		["741.852.96355", "a partial mask"],
		["741-852-963.55", "the separators swapped"],
		["7418529635a", "a letter"],
		["00000000000", "one repeated digit and no mask"],
		["741.852.963", "missing digits"],
		["", "nothing"],
	])("%j is invalid when it has %s", (input) => {
		const valid = isValidCPF(input);

		expect(valid).toBe(false);
	});
});

describe("isValidCPF without a mask", () => {
	test("a CPF without the mask is valid", () => {
		const input = "74185296355";

		const valid = isValidCPF(input);

		expect(valid).toBe(true);
	});
});
