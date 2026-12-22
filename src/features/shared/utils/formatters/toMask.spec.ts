import type { ChangeEvent } from "react";
import { describe, expect, test } from "vitest";

import { toMask } from "./toMask";

const deleting = {
	nativeEvent: { inputType: "deleteContentBackward" },
} as unknown as ChangeEvent<HTMLInputElement>;

describe("toMask", () => {
	test.each([
		["cpf", "74185296355", "741.852.963-55"],
		["cpf", "741852", "741.852"],
		["cnpj", "47385216000186", "47.385.216/0001-86"],
		["cnpj", "12abc34501de35", "12.ABC.345/01DE-35"],
		["cnpj", "12ABC34501DEX3Y5", "12.ABC.345/01DE-35"],
		["cnpj", "12ab", "12.AB"],
		["cep", "12345678", "12345-678"],
		["cnj", "00012345620268260100", "0001234-56.2026.8.26.0100"],
		["phone", "1134567890", "(11) 3456-7890"],
		["phone", "11912345678", "(11) 91234-5678"],
		["phone", "119123456789999", "(11) 91234-5678"],
		[
			"uuid",
			"123e4567-e89b-12d3-a456-426614174000",
			"123e4567-e89b-12d3-a456-426614174000",
		],
	] as const)("the %s mask shows %j as %s", (mask, value, expected) => {
		const text = toMask[mask](value, {});

		expect(text).toBe(expected);
	});

	test("a mask shows nothing when the value is empty", () => {
		const text = toMask.cpf("", {});

		expect(text).toBe("");
	});

	test("a mask keeps only letters when its type is letters", () => {
		const text = toMask.cpf("a1b2c3", { maskType: "letters" });

		expect(text).toBe("abc");
	});

	test("the brl mask shows typed digits as an amount in cents", () => {
		const text = toMask.brl("123456", {});

		expect(text).toBe("R$ 1.234,56");
	});

	test("the percentage mask shows the typed number as a percentage", () => {
		const text = toMask.percentage("12,5", {});

		expect(text).toBe("13%");
	});

	test("the percentage mask drops the last digit when the user deletes", () => {
		const text = toMask.percentage("125", { event: deleting });

		expect(text).toBe("12%");
	});

	test("the percentage mask is empty when the user deletes the only digit", () => {
		const text = toMask.percentage("5", { event: deleting });

		expect(text).toBe("");
	});

	test("the percentage mask reads the dots of its own text as thousands", () => {
		const text = toMask.percentage("1.000%0", {});

		expect(text).toBe("10.000%");
	});

	test("the brl mask keeps the sign of a negative amount", () => {
		const text = toMask.brl("-R$ 1,23", {});

		expect(text).toBe("-R$\u00a01,23");
	});

	test("the brl mask keeps a minus sign typed before the digits", () => {
		const signOnly = toMask.brl("-", {});

		const text = toMask.brl(`${signOnly}1`, {});

		expect(text).toBe("-R$\u00a00,01");
	});

	test("the percentage mask is empty when the value is empty", () => {
		const text = toMask.percentage("", {});

		expect(text).toBe("");
	});
});
