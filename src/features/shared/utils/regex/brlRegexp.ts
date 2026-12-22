/** The whole text is one amount in BRL, negative as `toBRL` writes it or not. */
export const brlRegexp = /^-?R\$\s?\d{1,3}(\.\d{3})*,\d{2}$/;

export const isValidBRL = (value: string): boolean =>
	brlRegexp.test(value.trim());
