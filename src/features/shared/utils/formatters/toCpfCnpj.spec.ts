import { describe, expect, test } from "vitest";

import { toCpfCnpj } from "./toCpfCnpj";

describe("toCpfCnpj", () => {
	test.each([
		["52998224725", "529.982.247-25"],
		["11222333000181", "11.222.333/0001-81"],
		["123", "123"],
		["", "-"],
		[null, "-"],
	])("%j shows as %s", (value, expected) => {
		const shown = toCpfCnpj(value);

		expect(shown).toBe(expected);
	});
});
