import { describe, expect, test } from "vitest";

import { parseBRLInput } from "./parseBRLInput";

describe("parseBRLInput", () => {
	test.each([
		{ input: "1", expected: "0,01" },
		{ input: "123456", expected: "1.234,56" },
		{ input: "R$ 1.234,5", expected: "123,45" },
		{ input: 500, expected: "5,00" },
		{ input: "-123", expected: "-1,23" },
		{ input: "R$ -5", expected: "-0,05" },
		{ input: -500, expected: "-5,00" },
		{ input: "-", expected: "-0,00" },
	])("$input shows as $expected", ({ input, expected }) => {
		const value = parseBRLInput(input);

		expect(value).toBe(expected);
	});

	test.each([undefined, "", "abc"])(
		"%j shows as zero reais when it holds no digits",
		(input) => {
			const value = parseBRLInput(input);

			expect(value).toBe("0,00");
		},
	);
});
