/**
 * A CNPJ with or without the full mask. Since the alphanumeric CNPJ, the first
 * 12 characters are digits or uppercase letters; the two check digits stay
 * numeric. Lowercase doesn't match: `cnpjSchema` and `cpfCnpjSchema` uppercase
 * the input first.
 */
export const cnpjRegexp =
	/^(?:[0-9A-Z]{12}\d{2}|[0-9A-Z]{2}\.[0-9A-Z]{3}\.[0-9A-Z]{3}\/[0-9A-Z]{4}-\d{2})$/;

// Receita Federal's rule: a character is worth its ASCII code minus 48, and the
// weights go from 2 to 9, right to left, starting over after 9.
const checkDigit = (characters: string): number => {
	let sum = 0;
	for (let i = 0; i < characters.length; i++) {
		const weight = (i % 8) + 2;
		sum += (characters.charCodeAt(characters.length - 1 - i) - 48) * weight;
	}

	const remainder = sum % 11;
	return remainder < 2 ? 0 : 11 - remainder;
};

export const isValidCNPJ = (value: string): boolean => {
	if (!cnpjRegexp.test(value)) return false;

	const cnpj = value.replace(/[./-]/g, "");
	if (/^(.)\1+$/.test(cnpj)) return false;

	return (
		checkDigit(cnpj.slice(0, 12)) === Number(cnpj[12]) &&
		checkDigit(cnpj.slice(0, 13)) === Number(cnpj[13])
	);
};
