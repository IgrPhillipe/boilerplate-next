import type { ChangeEvent } from "react";

import { parseCents, parseNumber } from "@/features/shared/utils/parser";
import { hasMinusSign } from "@/features/shared/utils/parser/hasMinusSign";

import { toBRL, toPercentage } from "./index";

export type MaskType = "letters" | "numbers" | "both";
export type MaskFormatterOptions = {
	event?: ChangeEvent<HTMLInputElement>;
	maskType?: MaskType;
	intlOptions?: Intl.NumberFormatOptions;
};

export type MaskFormatter = (
	value: string,
	options: MaskFormatterOptions,
) => string;

const MASK_REGEX = {
	letters: /[^a-zA-Z]+/g,
	numbers: /\D+/g,
	both: /[^a-zA-Z0-9]+/g,
};

const applyMask = (
	value: string | number,
	{ mask, maskType = "numbers" }: { mask: string; maskType?: MaskType },
): string => {
	if (!value) return "";

	const regex = MASK_REGEX[maskType];
	const unmaskedValue = String(value).replace(regex, "");

	let formattedValue = "";
	let position = 0;

	for (let i = 0; i < mask.length; i++) {
		if (mask[i] === "*" && unmaskedValue[position] !== undefined) {
			formattedValue += unmaskedValue[position++];
		} else if (unmaskedValue[position] !== undefined) {
			formattedValue += mask[i];
		}
	}

	return formattedValue;
};

const maskCPF = "***.***.***-**";
const maskCNPJ = "**.***.***/****-**";
const maskCEP = "*****-***";
const maskCNJ = "*******-**.****.*.**.****";
const maskPhone10 = "(**) ****-****";
const maskPhone11 = "(**) *****-****";
const maskUUID = "********-****-****-****-************";

export const formatCPF: MaskFormatter = (value, options) =>
	applyMask(value, { mask: maskCPF, maskType: options?.maskType });

// The first 12 characters of a CNPJ take letters; the two check digits don't.
export const formatCNPJ: MaskFormatter = (value) => {
	const characters = value.toUpperCase().replace(/[^0-9A-Z]/g, "");
	const checkDigits = characters.slice(12).replace(/\D/g, "");

	return applyMask(characters.slice(0, 12) + checkDigits, {
		mask: maskCNPJ,
		maskType: "both",
	});
};

export const formatCEP: MaskFormatter = (value, options) =>
	applyMask(value, { mask: maskCEP, maskType: options?.maskType });

export const formatPhone: MaskFormatter = (value) => {
	const digits = value.replace(/\D/g, "").slice(0, 11);

	if (digits.length <= 10) {
		return applyMask(digits, { mask: maskPhone10, maskType: "numbers" });
	}
	return applyMask(digits, { mask: maskPhone11, maskType: "numbers" });
};

export const formatCNJ: MaskFormatter = (value) => {
	const digits = value.replace(/\D/g, "").slice(0, 20);
	return applyMask(digits, { mask: maskCNJ, maskType: "numbers" });
};

export const formatBRL: MaskFormatter = (value, { intlOptions }) => {
	const numeric = parseCents(value);

	if (isNaN(numeric)) return "";

	// -0 shows as "-R$ 0,00", so a sign typed before the digits survives.
	const signed = numeric === 0 && hasMinusSign(value) ? -0 : numeric;

	return toBRL(signed, intlOptions);
};

export const formatPercentage: MaskFormatter = (
	value,
	{ event, intlOptions },
) => {
	const isDeleting =
		(event?.nativeEvent as InputEvent)?.inputType === "deleteContentBackward";

	if (!value || (isDeleting && value.length === 1)) {
		return "";
	}

	// The field holds pt-BR text, so its dots only separate thousands.
	const typed = isDeleting ? value.slice(0, -1) : value;
	const parsedValue = parseNumber(typed.replaceAll(".", "")) / 100;

	return toPercentage(parsedValue, intlOptions);
};

export const formatUUID: MaskFormatter = (value) =>
	applyMask(value, { mask: maskUUID, maskType: "both" });

export const toMask = {
	cpf: formatCPF,
	cnpj: formatCNPJ,
	cep: formatCEP,
	brl: formatBRL,
	percentage: formatPercentage,
	phone: formatPhone,
	cnj: formatCNJ,
	uuid: formatUUID,
};
