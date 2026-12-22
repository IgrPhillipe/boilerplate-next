import { describe, expect, test } from "vitest";

import {
	REQUIRED_CEP,
	REQUIRED_CNPJ,
	REQUIRED_CPF,
	REQUIRED_CPF_CNPJ,
	REQUIRED_EMAIL,
	REQUIRED_ERROR,
	REQUIRED_NUMBER,
	REQUIRED_PHONE,
	REQUIRED_RG,
	REQUIRED_URL,
} from "./constants";
import {
	cepSchema,
	cnpjSchema,
	cpfCnpjSchema,
	cpfSchema,
	dateFieldSchema,
	emailSchema,
	integerFieldSchema,
	numberFieldSchema,
	optionalIntegerFieldSchema,
	optionalNumberFieldSchema,
	optionalTextFieldSchema,
	phoneSchema,
	rgSchema,
	textFieldSchema,
	urlSchema,
} from "./primitives";

const VALID_CPF = "741.852.963-55";
const VALID_CNPJ = "47.385.216/0001-86";

describe("schemas", () => {
	test.each([
		{
			name: "urlSchema",
			schema: urlSchema,
			input: "https://example.test/a",
			expected: "https://example.test/a",
		},
		{
			name: "emailSchema",
			schema: emailSchema,
			input: "  Ana@Example.Test ",
			expected: "ana@example.test",
		},
		{
			name: "textFieldSchema",
			schema: textFieldSchema,
			input: "  Ana  ",
			expected: "Ana",
		},
		{
			name: "optionalTextFieldSchema",
			schema: optionalTextFieldSchema,
			input: " Ana ",
			expected: "Ana",
		},
		{
			name: "optionalTextFieldSchema",
			schema: optionalTextFieldSchema,
			input: undefined,
			expected: undefined,
		},
		{
			name: "rgSchema",
			schema: rgSchema,
			input: "12.345.678",
			expected: "12345678",
		},
		{
			name: "rgSchema",
			schema: rgSchema,
			input: "12.345.678-9",
			expected: "123456789",
		},
		{
			name: "rgSchema",
			schema: rgSchema,
			input: "12.345.678-x",
			expected: "12345678X",
		},
		{
			name: "rgSchema",
			schema: rgSchema,
			input: "12345678X",
			expected: "12345678X",
		},
		{
			name: "rgSchema",
			schema: rgSchema,
			input: "MG-12.345.678",
			expected: "MG12345678",
		},
		{
			name: "rgSchema",
			schema: rgSchema,
			input: "M-1.234.567",
			expected: "M1234567",
		},
		{
			name: "rgSchema",
			schema: rgSchema,
			input: "1.234.567",
			expected: "1234567",
		},
		{
			name: "rgSchema",
			schema: rgSchema,
			input: "741.852.963-55",
			expected: "74185296355",
		},
		{
			name: "rgSchema",
			schema: rgSchema,
			input: "SP 12.345.678-9",
			expected: "SP123456789",
		},
		{
			name: "rgSchema",
			schema: rgSchema,
			input: "rs12345678",
			expected: "RS12345678",
		},
		{
			name: "urlSchema",
			schema: urlSchema,
			input: "http://localhost:3000",
			expected: "http://localhost:3000",
		},
		{
			name: "cpfSchema",
			schema: cpfSchema,
			input: ` ${VALID_CPF} `,
			expected: VALID_CPF,
		},
		{
			name: "cpfSchema",
			schema: cpfSchema,
			input: "74185296355",
			expected: "74185296355",
		},
		{
			name: "cnpjSchema",
			schema: cnpjSchema,
			input: "12.abc.345/01de-35",
			expected: "12.ABC.345/01DE-35",
		},
		{
			name: "cpfCnpjSchema",
			schema: cpfCnpjSchema,
			input: "74185296355",
			expected: "74185296355",
		},
		{
			name: "cpfCnpjSchema",
			schema: cpfCnpjSchema,
			input: "47385216000186",
			expected: "47385216000186",
		},
		{
			name: "cpfCnpjSchema",
			schema: cpfCnpjSchema,
			input: "12abc34501de35",
			expected: "12ABC34501DE35",
		},
		{
			name: "cnpjSchema",
			schema: cnpjSchema,
			input: ` ${VALID_CNPJ} `,
			expected: VALID_CNPJ,
		},
		{
			name: "cpfCnpjSchema",
			schema: cpfCnpjSchema,
			input: VALID_CPF,
			expected: VALID_CPF,
		},
		{
			name: "cpfCnpjSchema",
			schema: cpfCnpjSchema,
			input: VALID_CNPJ,
			expected: VALID_CNPJ,
		},
		{
			name: "cepSchema",
			schema: cepSchema,
			input: "01310-100",
			expected: "01310-100",
		},
		{
			name: "phoneSchema",
			schema: phoneSchema,
			input: "(11) 91234-5678",
			expected: "(11) 91234-5678",
		},
		{
			name: "phoneSchema",
			schema: phoneSchema,
			input: "1134567890",
			expected: "1134567890",
		},
		{
			name: "integerFieldSchema",
			schema: integerFieldSchema,
			input: 3,
			expected: 3,
		},
		{
			name: "numberFieldSchema",
			schema: numberFieldSchema,
			input: 1.5,
			expected: 1.5,
		},
		{
			name: "optionalNumberFieldSchema",
			schema: optionalNumberFieldSchema,
			input: undefined,
			expected: undefined,
		},
		{
			name: "optionalIntegerFieldSchema",
			schema: optionalIntegerFieldSchema,
			input: 2,
			expected: 2,
		},
	])(
		"$name accepts $input and gives $expected",
		({ schema, input, expected }) => {
			const result = schema.safeParse(input);

			expect(result.data).toEqual(expected);
		},
	);

	test.each(
		[
			{
				name: "urlSchema",
				schema: urlSchema,
				input: "not a url",
				message: REQUIRED_URL,
			},
			{
				name: "emailSchema",
				schema: emailSchema,
				input: "ana@",
				message: REQUIRED_EMAIL,
			},
			{
				name: "rgSchema",
				schema: rgSchema,
				input: "123",
				message: REQUIRED_RG,
			},
			{
				name: "urlSchema",
				schema: urlSchema,
				input: "javascript:alert(1)",
				message: REQUIRED_URL,
			},
			{
				name: "urlSchema",
				schema: urlSchema,
				input: "data:text/html,a",
				message: REQUIRED_URL,
			},
			{
				name: "urlSchema",
				schema: urlSchema,
				input: "ftp://example.test/a",
				message: REQUIRED_URL,
			},
			{
				name: "urlSchema",
				schema: urlSchema,
				input: "mailto:ana@example.test",
				message: REQUIRED_URL,
			},
			{
				name: "rgSchema",
				schema: rgSchema,
				input: "abc12345678",
				message: REQUIRED_RG,
			},
			{
				name: "rgSchema",
				schema: rgSchema,
				input: "RG 12.345.678-9",
				message: REQUIRED_RG,
			},
			{
				name: "rgSchema",
				schema: rgSchema,
				input: "ZZ12345678",
				message: REQUIRED_RG,
			},
			{
				name: "rgSchema",
				schema: rgSchema,
				input: "12-345-678",
				message: REQUIRED_RG,
			},
			{
				name: "rgSchema",
				schema: rgSchema,
				input: "12.34.5678",
				message: REQUIRED_RG,
			},
			{
				name: "rgSchema",
				schema: rgSchema,
				input: "12.345.678-Z",
				message: REQUIRED_RG,
			},
			{
				name: "rgSchema",
				schema: rgSchema,
				input: "123456789012345",
				message: REQUIRED_RG,
			},
			{
				name: "cpfSchema",
				schema: cpfSchema,
				input: "741.852.963-56",
				message: REQUIRED_CPF,
			},
			{
				name: "cpfSchema",
				schema: cpfSchema,
				input: 949,
				message: REQUIRED_ERROR,
			},
			{
				name: "cnpjSchema",
				schema: cnpjSchema,
				input: "47.385.216/0001-87",
				message: REQUIRED_CNPJ,
			},
			{
				name: "cpfCnpjSchema",
				schema: cpfCnpjSchema,
				input: "741.852.963-56",
				message: REQUIRED_CPF_CNPJ,
			},
			{
				name: "cpfCnpjSchema",
				schema: cpfCnpjSchema,
				input: "47.385.216/0001-87",
				message: REQUIRED_CPF_CNPJ,
			},
			{
				name: "cpfCnpjSchema",
				schema: cpfCnpjSchema,
				input: "12345",
				message: REQUIRED_CPF_CNPJ,
			},
			{
				name: "cpfCnpjSchema",
				schema: cpfCnpjSchema,
				input: "741.852.96355",
				message: REQUIRED_CPF_CNPJ,
			},
			{
				name: "cpfCnpjSchema",
				schema: cpfCnpjSchema,
				input: "12ABC34501DE36",
				message: REQUIRED_CPF_CNPJ,
			},
			{
				name: "cepSchema",
				schema: cepSchema,
				input: "0131-100",
				message: REQUIRED_CEP,
			},
			{
				name: "phoneSchema",
				schema: phoneSchema,
				input: "123",
				message: REQUIRED_PHONE,
			},
			{
				name: "phoneSchema",
				schema: phoneSchema,
				input: "123456789012",
				message: REQUIRED_PHONE,
			},
			{
				name: "integerFieldSchema",
				schema: integerFieldSchema,
				input: 1.5,
				message: REQUIRED_NUMBER,
			},
			{
				name: "numberFieldSchema",
				schema: numberFieldSchema,
				input: "1",
				message: REQUIRED_ERROR,
			},
			{
				name: "dateFieldSchema",
				schema: dateFieldSchema,
				input: "2026-01-15",
				message: REQUIRED_ERROR,
			},
			{
				name: "optionalIntegerFieldSchema",
				schema: optionalIntegerFieldSchema,
				input: 1.5,
				message: REQUIRED_NUMBER,
			},
		].map((row) => ({ ...row, shown: JSON.stringify(row.input) })),
	)('$name refuses $shown with "$message"', ({ schema, input, message }) => {
		const result = schema.safeParse(input);

		expect(result.error?.issues[0]?.message).toBe(message);
	});

	test("optionalTextFieldSchema gives undefined for a blank text", () => {
		const result = optionalTextFieldSchema.safeParse("  ");

		expect(result).toEqual({ success: true, data: undefined });
	});

	test("textFieldSchema refuses a blank text with the required message", () => {
		const result = textFieldSchema.safeParse("   ");

		expect(result.error?.issues[0]?.message).toBe(REQUIRED_ERROR);
	});

	test("a missing text field gives the required message", () => {
		const result = textFieldSchema.safeParse(undefined);

		expect(result.error?.issues[0]?.message).toBe(REQUIRED_ERROR);
	});

	test("a date field accepts a Date", () => {
		const result = dateFieldSchema.safeParse(new Date());

		expect(result.success).toBe(true);
	});
});
