import { describe, expect, test } from "vitest";

import { toCpfCnpj } from "./toCpfCnpj";

describe("toCpfCnpj", () => {
	test.each([
		["00000000949", "000.000.009-49"],
		["00000009000100", "00.000.009/0001-00"],
		["123", "123"],
		["", "-"],
		[null, "-"],
	])("%j shows as %s", (value, expected) => {
		const shown = toCpfCnpj(value);

		expect(shown).toBe(expected);
	});
});
