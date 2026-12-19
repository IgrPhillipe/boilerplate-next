import { describe, expect, test } from "vitest";

import { parseBRLInput } from "./parseBRLInput";

describe("parseBRLInput", () => {
	test.each([
		["1", "0,01"],
		["12345", "123,45"],
		["R$ 1.234,56", "1.234,56"],
		[500, "5,00"],
	])("%j shows as %s", (value, expected) => {
		const shown = parseBRLInput(value);

		expect(shown).toBe(expected);
	});

	test("no digits show as zero", () => {
		const shown = parseBRLInput("abc");

		expect(shown).toBe("0,00");
	});
});
