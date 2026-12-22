import { hasMinusSign } from "./hasMinusSign";
import { parseCents } from "./parseCents";

/** The typed digits as an amount in cents, in pt-BR: "R$ -123" is "-1,23". */
export const parseBRLInput = (value?: string | number): string => {
	const text = String(value);
	const amount = parseCents(text);
	// -0 shows as "-0,00", so a sign typed before the digits survives.
	const signed = amount === 0 && hasMinusSign(text) ? -0 : amount;

	return signed.toLocaleString("pt-BR", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
};
