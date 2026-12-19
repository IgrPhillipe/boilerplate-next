import { describe, expect, test } from "vitest";

import { parseCents } from "./parseCents";

describe("parseCents", () => {
	test.each([
		["1.234,56", 1234.56],
		["R$ 1.234,56", 1234.56],
		["0,05", 0.05],
		["100", 1],
		["", 0],
	])("%j becomes %d", (value, expected) => {
		const amount = parseCents(value);

		expect(amount).toBe(expected);
	});
});
