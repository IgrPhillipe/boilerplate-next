import { describe, expect, test } from "vitest";

import { toCpfCnpj } from "./toCpfCnpj";

describe("toCpfCnpj", () => {
	test.each([
		{ value: "74185296355", expected: "741.852.963-55", kind: "a CPF" },
		{ value: "47385216000186", expected: "47.385.216/0001-86", kind: "a CNPJ" },
		{ value: "741.852.963-55", expected: "741.852.963-55", kind: "formatted" },
		{ value: "123", expected: "123", kind: "neither a CPF nor a CNPJ" },
		{
			value: "12abc34501de35",
			expected: "12.ABC.345/01DE-35",
			kind: "an alphanumeric CNPJ",
		},
		{
			value: "741.852.96355",
			expected: "741.852.96355",
			kind: "partly masked",
		},
		{
			value: "47-385-216-0001-86",
			expected: "47-385-216-0001-86",
			kind: "wrongly masked",
		},
	])("$value shows as $expected when it is $kind", ({ value, expected }) => {
		const text = toCpfCnpj(value);

		expect(text).toBe(expected);
	});

	test.each([null, undefined, ""])(
		"%j shows as a dash when there is no document",
		(value) => {
			const text = toCpfCnpj(value);

			expect(text).toBe("-");
		},
	);
});
