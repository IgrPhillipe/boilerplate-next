import { describe, expect, test } from "vitest";

import { brlRegexp, isValidBRL } from "./brlRegexp";

describe("isValidBRL", () => {
	test.each([
		"R$ 1,00",
		"R$0,99",
		"R$ 1.234,56",
		"R$ 12.345.678,90",
		"  R$ 5,50  ",
		"-R$ 0,50",
	])("%j is valid when it is an amount in BRL", (input) => {
		const valid = isValidBRL(input);

		expect(valid).toBe(true);
	});

	test.each([
		["1,00", "no currency symbol"],
		["R$ 1.00", "a dot as the decimal separator"],
		["R$ 1.234.56", "no decimal comma"],
		["R$ 10", "no cents"],
		["R$ 1,0", "one decimal digit"],
		["R$ ,50", "no integer part"],
		["", "nothing"],
		["Total: R$ 1,00", "text before the amount"],
		["R$ 1,000", "a third decimal digit"],
		["R$ 1,00 and more", "text after the amount"],
	])("%j is invalid when it has %s", (input) => {
		const valid = isValidBRL(input);

		expect(valid).toBe(false);
	});
});

describe("brlRegexp", () => {
	test("the expression itself doesn't match part of a text", () => {
		const text = "Total: R$ 1,00";

		const found = brlRegexp.test(text);

		expect(found).toBe(false);
	});
});
