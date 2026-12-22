import { hasMinusSign } from "./hasMinusSign";

const THOUSANDS = /^[1-9]\d{0,2}(\.\d{3})+$/;

const toDecimalNotation = (digits: string): string => {
	if (digits.includes(",")) {
		// A dot after the comma is another locale's notation, so it's refused.
		if (digits.lastIndexOf(".") > digits.indexOf(",")) return "NaN";
		return digits.replaceAll(".", "").replace(",", ".");
	}

	return THOUSANDS.test(digits) ? digits.replaceAll(".", "") : digits;
};

/**
 * Reads a number typed in pt-BR or with a decimal dot, ignoring other
 * characters ("R$", "%") and keeping the sign.
 *
 * - With a comma, the comma is the decimal mark and dots separate thousands:
 *   "1.234,5" is 1234.5.
 * - Without a comma, dots separate thousands only when every group after them
 *   has three digits: "1.500" is 1500 and "1.234.567" is 1234567.
 * - Any other single dot is decimal: "1.5" is 1.5, "0.500" is 0.5 and
 *   "1234.567" is 1234.567.
 *
 * What can't be read ("", "abc", "1,2,3", "1,234.56", "1.23.456") is 0.
 */
export const parseNumber = (value: string | undefined): number => {
	if (!value) return 0;

	const parsed = Number(toDecimalNotation(value.replace(/[^\d.,]/g, "")));
	if (!parsed) return 0;

	return hasMinusSign(value) ? -parsed : parsed;
};
