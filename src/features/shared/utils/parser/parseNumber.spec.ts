import { describe, expect, test } from "vitest";

import { parseNumber } from "./parseNumber";

describe("parseNumber", () => {
	test.each([
		["1.234,56", 1234.56],
		["12,5", 12.5],
		["R$ 7", 7],
	])("%j becomes %d", (value, expected) => {
		const parsed = parseNumber(value);

		expect(parsed).toBe(expected);
	});

	test.each([undefined, "", "abc", "1,2,3"])(
		"%j becomes 0 when it holds no number",
		(value) => {
			const parsed = parseNumber(value);

			expect(parsed).toBe(0);
		},
	);
});
