import { describe, expect, test } from "vitest";

import { parseNumber } from "./parseNumber";

describe("parseNumber", () => {
	test.each([
		{ input: "1.234,56", expected: 1234.56 },
		{ input: "1.234,5", expected: 1234.5 },
		{ input: "12,5", expected: 12.5 },
		{ input: "R$ 7", expected: 7 },
		{ input: "1.5", expected: 1.5 },
		{ input: "1.50", expected: 1.5 },
		{ input: "0.500", expected: 0.5 },
		{ input: "1234.567", expected: 1234.567 },
		{ input: "1.500", expected: 1500 },
		{ input: "1.234.567", expected: 1234567 },
		{ input: "1,500", expected: 1.5 },
		{ input: "-1,5", expected: -1.5 },
		{ input: "R$ -1.500", expected: -1500 },
		{ input: "-1.5", expected: -1.5 },
		{ input: "−5", expected: -5 },
		{ input: "- ,5", expected: -0.5 },
		{ input: "-US$ 5", expected: -5 },
		{ input: "-CHF 5", expected: -5 },
		{ input: "pre-pago 5", expected: 5 },
		{ input: "covid-19", expected: 19 },
	])("$input parses to $expected", ({ input, expected }) => {
		const value = parseNumber(input);

		expect(value).toBe(expected);
	});

	test.each([
		{ state: "missing", input: undefined },
		{ state: "empty", input: "" },
		{ state: "only letters", input: "abc" },
		{ state: "not a number", input: "1,2,3" },
		{ state: "in another locale's notation", input: "1,234.56" },
		{ state: "grouped wrongly", input: "1.23.456" },
		{ state: "a minus sign alone", input: "-" },
	])("the result is zero when the input is $state", ({ input }) => {
		const value = parseNumber(input);

		expect(value).toBe(0);
	});
});
