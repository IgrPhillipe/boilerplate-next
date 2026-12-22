import { describe, expect, test } from "vitest";

import { parseCents } from "./parseCents";

describe("parseCents", () => {
	test.each([
		{ input: "R$ 1.234,56", expected: 1234.56 },
		{ input: "-R$ 1.234,56", expected: -1234.56 },
		{ input: "5", expected: 0.05 },
		{ input: "", expected: 0 },
	])("$input parses to $expected", ({ input, expected }) => {
		const value = parseCents(input);

		expect(value).toBe(expected);
	});
});
