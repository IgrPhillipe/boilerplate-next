import { cnpjRegexp, cpfRegexp } from "@/features/shared/utils/regex";

/**
 * Masks a CPF or a CNPJ, numeric or alphanumeric. Anything else, a partial or
 * wrong mask included, is shown as it came. Check digits aren't verified.
 */
export const toCpfCnpj = (value?: string | null): string => {
	if (!value) return "-";

	const document = value.trim().toUpperCase();

	if (cpfRegexp.test(document)) {
		return document
			.replace(/\D/g, "")
			.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
	}

	if (cnpjRegexp.test(document)) {
		return document
			.replace(/[./-]/g, "")
			.replace(/(.{2})(.{3})(.{3})(.{4})(.{2})/, "$1.$2.$3/$4-$5");
	}

	return value;
};
