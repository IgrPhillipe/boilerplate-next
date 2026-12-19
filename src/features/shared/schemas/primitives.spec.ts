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

const VALID_CPF = "529.982.247-25";
const VALID_CNPJ = "11.222.333/0001-81";

describe("schemas", () => {
	test.each([
		[
			"urlSchema",
			urlSchema,
			"https://example.test/a",
			"https://example.test/a",
		],
		["emailSchema", emailSchema, "  Ana@Example.Test ", "ana@example.test"],
		["textFieldSchema", textFieldSchema, "  Ana  ", "Ana"],
		["optionalTextFieldSchema", optionalTextFieldSchema, "  ", undefined],
		["optionalTextFieldSchema", optionalTextFieldSchema, " Ana ", "Ana"],
		["optionalTextFieldSchema", optionalTextFieldSchema, undefined, undefined],
		["rgSchema", rgSchema, "12.345.678", "12345678"],
		["cpfSchema", cpfSchema, ` ${VALID_CPF} `, VALID_CPF],
		["cnpjSchema", cnpjSchema, ` ${VALID_CNPJ} `, VALID_CNPJ],
		["cpfCnpjSchema", cpfCnpjSchema, VALID_CPF, VALID_CPF],
		["cpfCnpjSchema", cpfCnpjSchema, VALID_CNPJ, VALID_CNPJ],
		["cepSchema", cepSchema, "01310-100", "01310-100"],
		["phoneSchema", phoneSchema, "(11) 91234-5678", "(11) 91234-5678"],
		["phoneSchema", phoneSchema, "1134567890", "1134567890"],
		["integerFieldSchema", integerFieldSchema, 3, 3],
		["numberFieldSchema", numberFieldSchema, 1.5, 1.5],
		[
			"optionalNumberFieldSchema",
			optionalNumberFieldSchema,
			undefined,
			undefined,
		],
		["optionalIntegerFieldSchema", optionalIntegerFieldSchema, 2, 2],
	])("%s accepts %j and gives %j", (_name, schema, input, expected) => {
		const result = schema.safeParse(input);

		expect(result.data).toEqual(expected);
	});

	test.each([
		["urlSchema", urlSchema, "not a url", REQUIRED_URL],
		["emailSchema", emailSchema, "ana@", REQUIRED_EMAIL],
		["textFieldSchema", textFieldSchema, "   ", REQUIRED_ERROR],
		["rgSchema", rgSchema, "123", REQUIRED_RG],
		["cpfSchema", cpfSchema, "529.982.247-26", REQUIRED_CPF],
		["cnpjSchema", cnpjSchema, "11.222.333/0001-82", REQUIRED_CNPJ],
		["cpfCnpjSchema", cpfCnpjSchema, "529.982.247-26", REQUIRED_CPF_CNPJ],
		["cpfCnpjSchema", cpfCnpjSchema, "11.222.333/0001-82", REQUIRED_CPF_CNPJ],
		["cpfCnpjSchema", cpfCnpjSchema, "12345", REQUIRED_CPF_CNPJ],
		["cepSchema", cepSchema, "0131-100", REQUIRED_CEP],
		["phoneSchema", phoneSchema, "123", REQUIRED_PHONE],
		["phoneSchema", phoneSchema, "123456789012", REQUIRED_PHONE],
		["integerFieldSchema", integerFieldSchema, 1.5, REQUIRED_NUMBER],
		["numberFieldSchema", numberFieldSchema, "1", REQUIRED_ERROR],
		["dateFieldSchema", dateFieldSchema, "2026-01-15", REQUIRED_ERROR],
		[
			"optionalIntegerFieldSchema",
			optionalIntegerFieldSchema,
			1.5,
			REQUIRED_NUMBER,
		],
	])("%s refuses %j with the message %j", (_name, schema, input, message) => {
		const result = schema.safeParse(input);

		expect(result.error?.issues[0]?.message).toBe(message);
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
