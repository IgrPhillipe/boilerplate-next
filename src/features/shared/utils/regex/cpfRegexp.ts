/** A CPF as 11 digits or in the full mask; a partial mask doesn't match. */
export const cpfRegexp = /^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/;

const checkDigit = (digits: string): number => {
	let sum = 0;
	for (let i = 0; i < digits.length; i++) {
		sum += Number(digits[i]) * (digits.length + 1 - i);
	}

	return ((sum * 10) % 11) % 10;
};

export const isValidCPF = (value: string): boolean => {
	if (!cpfRegexp.test(value)) return false;

	const cpf = value.replace(/\D/g, "");
	if (/^(\d)\1+$/.test(cpf)) return false;

	return (
		checkDigit(cpf.slice(0, 9)) === Number(cpf[9]) &&
		checkDigit(cpf.slice(0, 10)) === Number(cpf[10])
	);
};
