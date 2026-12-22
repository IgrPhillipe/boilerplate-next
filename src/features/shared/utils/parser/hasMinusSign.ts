/** A minus sign counts when it comes before the first digit: "-R$ 5", "R$ -5". */
export const hasMinusSign = (value: string): boolean => /^\D*[-−]/.test(value);
