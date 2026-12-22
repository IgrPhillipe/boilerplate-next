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
		["rgSchema", rgSchema, "12.345.678-9", "123456789"],
		["rgSchema", rgSchema, "12.345.678-x", "12345678X"],
		["rgSchema", rgSchema, "12345678X", "12345678X"],
		["rgSchema", rgSchema, "MG-12.345.678", "MG12345678"],
		["rgSchema", rgSchema, "M-1.234.567", "M1234567"],
		["rgSchema", rgSchema, "1.234.567", "1234567"],
		["rgSchema", rgSchema, "741.852.963-55", "74185296355"],
		["rgSchema", rgSchema, "SP 12.345.678-9", "SP123456789"],
		["rgSchema", rgSchema, "rs12345678", "RS12345678"],
		["urlSchema", urlSchema, "http://localhost:3000", "http://localhost:3000"],
		["cpfSchema", cpfSchema, ` ${VALID_CPF} `, VALID_CPF],
		["cpfSchema", cpfSchema, "74185296355", "74185296355"],
		["cnpjSchema", cnpjSchema, "12.abc.345/01de-35", "12.ABC.345/01DE-35"],
		["cpfCnpjSchema", cpfCnpjSchema, "74185296355", "74185296355"],
		["cpfCnpjSchema", cpfCnpjSchema, "47385216000186", "47385216000186"],
		["cpfCnpjSchema", cpfCnpjSchema, "12abc34501de35", "12ABC34501DE35"],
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
		["urlSchema", urlSchema, "javascript:alert(1)", REQUIRED_URL],
		["urlSchema", urlSchema, "data:text/html,a", REQUIRED_URL],
		["urlSchema", urlSchema, "ftp://example.test/a", REQUIRED_URL],
		["urlSchema", urlSchema, "mailto:ana@example.test", REQUIRED_URL],
		["rgSchema", rgSchema, "abc12345678", REQUIRED_RG],
		["rgSchema", rgSchema, "RG 12.345.678-9", REQUIRED_RG],
		["rgSchema", rgSchema, "ZZ12345678", REQUIRED_RG],
		["rgSchema", rgSchema, "12-345-678", REQUIRED_RG],
		["rgSchema", rgSchema, "12.34.5678", REQUIRED_RG],
		["rgSchema", rgSchema, "12.345.678-Z", REQUIRED_RG],
		["rgSchema", rgSchema, "123456789012345", REQUIRED_RG],
		["cpfSchema", cpfSchema, "741.852.963-56", REQUIRED_CPF],
		["cpfSchema", cpfSchema, 949, REQUIRED_ERROR],
		["cnpjSchema", cnpjSchema, "47.385.216/0001-87", REQUIRED_CNPJ],
		["cpfCnpjSchema", cpfCnpjSchema, "741.852.963-56", REQUIRED_CPF_CNPJ],
		["cpfCnpjSchema", cpfCnpjSchema, "47.385.216/0001-87", REQUIRED_CPF_CNPJ],
		["cpfCnpjSchema", cpfCnpjSchema, "12345", REQUIRED_CPF_CNPJ],
		["cpfCnpjSchema", cpfCnpjSchema, "741.852.96355", REQUIRED_CPF_CNPJ],
		["cpfCnpjSchema", cpfCnpjSchema, "12ABC34501DE36", REQUIRED_CPF_CNPJ],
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
