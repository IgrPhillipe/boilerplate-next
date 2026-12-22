import { hasMinusSign } from "./hasMinusSign";

/**
 * Reads the digits of a masked amount as cents: "R$ 1.234,56" is 1234.56 and
 * "12" is 0.12. The sign is kept, and a text with no digits is 0.
 */
export const parseCents = (value: string): number => {
	const cents = Number(String(value).replace(/\D/g, ""));
	if (!cents) return 0;

	return (hasMinusSign(String(value)) ? -cents : cents) / 100;
};
