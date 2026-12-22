import { describe, expect, test } from "vitest";

import { cnpjRegexp, isValidCNPJ } from "./cnpjRegexp";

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
		["47385216000100", "a wrong first check digit and the second one for it"],
		["47.385.216/0001-87", "a wrong second check digit"],
		["11.111.111/1111-11", "one repeated digit"],
		["47.385.216000186", "a partial mask"],
		["47-385-216/0001.86", "the separators swapped"],
		["12.ABC.345/01DE-36", "a wrong check digit after letters"],
		["12.ABC.345/01DE-3A", "a letter as a check digit"],
		["12.abc.345/01de-35", "lowercase letters"],
		["00000000000000", "one repeated digit and no mask"],
		["47.385.216/0001", "missing digits"],
		["", "nothing"],
	])("%j is invalid when it has %s", (input) => {
		const valid = isValidCNPJ(input);

		expect(valid).toBe(false);
	});
});

describe("isValidCNPJ with the other forms", () => {
	// "12.ABC.345/01DE-35" is the example of Receita Federal's calculation.
	test.each([
		"47385216000186",
		"12.ABC.345/01DE-35",
		"12ABC34501DE35",
		"A1B2C3D4000193",
	])("%j is valid when its check digits are right", (input) => {
		const valid = isValidCNPJ(input);

		expect(valid).toBe(true);
	});
});

describe("cnpjRegexp", () => {
	test.each(["12ABC34501DEA5", "12ABC34501DE3A"])(
		"%j doesn't match, because an unmasked CNPJ ends in two digits",
		(input) => {
			const matches = cnpjRegexp.test(input);

			expect(matches).toBe(false);
		},
	);
});
