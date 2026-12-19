import { describe, expect, test } from "vitest";

import { centsToNumber } from "./centsToNumber";

describe("centsToNumber", () => {
	test.each([
		{ cents: 123456, expected: 1234.56 },
		{ cents: 5, expected: 0.05 },
		{ cents: 0, expected: 0 },
	])("$cents cents become $expected reais", ({ cents, expected }) => {
		const reais = centsToNumber(cents);

		expect(reais).toBe(expected);
	});
});
