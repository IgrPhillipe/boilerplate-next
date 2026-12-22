import { z } from "zod";

import { isValidCNPJ, isValidCPF } from "@/features/shared/utils/regex";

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

export const urlSchema = z
	.string({ error: REQUIRED_ERROR })
	.trim()
	.url({ protocol: /^https?$/, error: REQUIRED_URL });

export const emailSchema = z
	.string({ error: REQUIRED_ERROR })
	.trim()
	.toLowerCase()
	.email({ error: REQUIRED_EMAIL });

export const textFieldSchema = z
	.string({ error: REQUIRED_ERROR })
	.trim()
	.min(1, { error: REQUIRED_ERROR });

export const optionalTextFieldSchema = z
	.string()
	.trim()
	.transform((v) => (v === "" ? undefined : v))
	.optional();

const STATE_CODES =
	"AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO";
// RG numbers vary by state: an optional state code ("MG-", or the "M" of older
// ones from Minas Gerais), digits with or without dots, and a check digit that
// can be X.
const RG_FORMAT = new RegExp(
	`^(?:(?:${STATE_CODES}|M)[- ]?)?(?:\\d{1,3}(?:\\.\\d{3})+|\\d+)(?:-\\d{2}|-?[\\dX])?$`,
);

export const rgSchema = z
	.string({ error: REQUIRED_ERROR })
	.trim()
	.toUpperCase()
	.regex(RG_FORMAT, { error: REQUIRED_RG })
	.transform((v) => v.replace(/[^\dA-Z]/g, ""))
	.pipe(z.string().regex(/^[A-Z]{0,2}\d{4,13}[\dX]$/, { error: REQUIRED_RG }));

export const cpfSchema = z
	.string({ error: REQUIRED_ERROR })
	.trim()
	.refine((cpf) => isValidCPF(cpf), { error: REQUIRED_CPF });

export const cnpjSchema = z
	.string({ error: REQUIRED_ERROR })
	.trim()
	.toUpperCase()
	.refine((cnpj) => isValidCNPJ(cnpj), { error: REQUIRED_CNPJ });

export const cpfCnpjSchema = z
	.string({ error: REQUIRED_ERROR })
	.trim()
	.toUpperCase()
	.refine((value) => isValidCPF(value) || isValidCNPJ(value), {
		error: REQUIRED_CPF_CNPJ,
	});

export const cepSchema = z
	.string({ error: REQUIRED_ERROR })
	.trim()
	.refine((value) => value.replace(/[^\d]/g, "").length === 8, {
		error: REQUIRED_CEP,
	});

export const phoneSchema = z
	.string({ error: REQUIRED_ERROR })
	.trim()
	.refine(
		(value) => {
			const clean = value.replace(/[^\d]/g, "");
			return clean.length >= 10 && clean.length <= 11;
		},
		{ error: REQUIRED_PHONE },
	);

export const dateFieldSchema = z.date({ error: REQUIRED_ERROR });

export const numberFieldSchema = z.number({ error: REQUIRED_ERROR });

export const integerFieldSchema = z
	.number({ error: REQUIRED_ERROR })
	.int({ error: REQUIRED_NUMBER });

export const optionalNumberFieldSchema = z
	.number({ error: REQUIRED_ERROR })
	.optional();

export const optionalIntegerFieldSchema = z
	.number({ error: REQUIRED_ERROR })
	.int({ error: REQUIRED_NUMBER })
	.optional();
