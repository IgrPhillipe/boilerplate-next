import { describe, expect, test } from "vitest";

import { parseCents } from "./parseCents";

describe("parseCents", () => {
	test.each([
		{ input: "1.234,56", expected: 1234.56 },
		{ input: "R$ 1.234,56", expected: 1234.56 },
		{ input: "R$ 0,05", expected: 0.05 },
		{ input: "12", expected: 0.12 },
		{ input: "100", expected: 1 },
		{ input: "-R$ 1.234,56", expected: -1234.56 },
		{ input: "-BRL 1.234,56", expected: -1234.56 },
		{ input: "R$ -0,05", expected: -0.05 },
		{ input: "-100", expected: -1 },
		{ input: "10-0", expected: 1 },
	])("$input parses to $expected", ({ input, expected }) => {
		const value = parseCents(input);

		expect(value).toBe(expected);
	});

	test.each(["", "abc", "-", "-R$ 0,00"])(
		"%j parses to zero when it holds no digits",
		(input) => {
			const value = parseCents(input);

			expect(value).toBe(0);
		},
	);
});
