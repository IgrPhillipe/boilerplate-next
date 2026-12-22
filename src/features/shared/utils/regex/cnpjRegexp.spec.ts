import { describe, expect, test } from "vitest";

import { isValidCNPJ } from "./cnpjRegexp";

describe("isValidCNPJ", () => {
	test.each([
		{ input: "47.385.216/0001-86", expected: true, why: "right check digits" },
		{ input: "12.ABC.345/01DE-35", expected: true, why: "letters" },
		{ input: "47.385.216/0001-87", expected: false, why: "a wrong digit" },
		{ input: "12.ABC.345/01DE-36", expected: false, why: "a wrong digit" },
		{ input: "11.111.111/1111-11", expected: false, why: "a repeated digit" },
	])("$input answers $expected for $why", ({ input, expected }) => {
		const valid = isValidCNPJ(input);

		expect(valid).toBe(expected);
	});
});
