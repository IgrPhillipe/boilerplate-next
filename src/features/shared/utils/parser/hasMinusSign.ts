/**
 * A minus sign counts when it comes before the first digit and belongs to the
 * number: "-R$ 5", "-BRL 5", "R$ -5", or a sign typed before any digit. The hyphen of a
 * word ("pre-pago 5") isn't one.
 */
export const hasMinusSign = (value: string): boolean =>
	/^\D*?(?<![\p{L}\p{N}])[-−]\s*(?:(?:\p{Lu}{3}|\p{L}{0,2}\p{Sc})\s*)?(?:[.,]?\d|$)/u.test(
		value,
	);
