import { describe, expect, test } from "vitest";

import { parseNumber } from "./parseNumber";

describe("parseNumber", () => {
	test.each([
		{ input: "1.234,56", expected: 1234.56 },
		{ input: "1.234,5", expected: 1234.5 },
		{ input: "12,5", expected: 12.5 },
		{ input: "R$ 7", expected: 7 },
	])("$input parses to $expected", ({ input, expected }) => {
		const value = parseNumber(input);

		expect(value).toBe(expected);
	});

	test.each([
		{ state: "missing", input: undefined },
		{ state: "empty", input: "" },
		{ state: "only letters", input: "abc" },
		{ state: "not a number", input: "1,2,3" },
	])("the result is zero when the input is $state", ({ input }) => {
		const value = parseNumber(input);

		expect(value).toBe(0);
	});
});
