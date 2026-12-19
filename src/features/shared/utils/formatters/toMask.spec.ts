import type { ChangeEvent } from "react";
import { describe, expect, test } from "vitest";

import { toMask } from "./toMask";

const deleting = {
	nativeEvent: { inputType: "deleteContentBackward" },
} as unknown as ChangeEvent<HTMLInputElement>;

describe("toMask", () => {
	test.each([
		["cpf", "52998224725", "529.982.247-25"],
		["cpf", "529982", "529.982"],
		["cnpj", "11222333000181", "11.222.333/0001-81"],
		["cep", "01310100", "01310-100"],
		["cnj", "00012345620268260100", "0001234-56.2026.8.26.0100"],
		["phone", "1134567890", "(11) 3456-7890"],
		["phone", "11912345678", "(11) 91234-5678"],
		["phone", "119123456789999", "(11) 91234-5678"],
		[
			"uuid",
			"123e4567-e89b-12d3-a456-426614174000",
			"123e4567-e89b-12d3-a456-426614174000",
		],
	] as const)("%s mask shows %j as %s", (mask, value, expected) => {
		const shown = toMask[mask](value, {});

		expect(shown).toBe(expected);
	});

	test("a mask shows nothing when the value is empty", () => {
		const shown = toMask.cpf("", {});

		expect(shown).toBe("");
	});

	test("the letters mask drops digits and punctuation", () => {
		const shown = toMask.cpf("a1b2c3", { maskType: "letters" });

		expect(shown).toBe("abc");
	});

	test("the brl mask shows typed digits as an amount", () => {
		const shown = toMask.brl("123456", {});

		expect(shown).toBe("R$ 1.234,56");
	});

	test("the percentage mask shows the typed number as a percentage", () => {
		const shown = toMask.percentage("12,5", {});

		expect(shown).toBe("13%");
	});

	test("the percentage mask drops the last digit when the user deletes", () => {
		const shown = toMask.percentage("125", { event: deleting });

		expect(shown).toBe("12%");
	});

	test("the percentage mask is empty when the user deletes the only digit", () => {
		const shown = toMask.percentage("5", { event: deleting });

		expect(shown).toBe("");
	});

	test("the percentage mask is empty when the value is empty", () => {
		const shown = toMask.percentage("", {});

		expect(shown).toBe("");
	});
});
