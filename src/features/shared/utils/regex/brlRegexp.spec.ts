import { describe, expect, test } from "vitest";

import { isValidBRL } from "./brlRegexp";

describe("isValidBRL", () => {
	test.each(["R$ 1.234,56", "R$0,99", "  R$ 10,00  "])(
		"%j is a valid amount",
		(value) => {
			const valid = isValidBRL(value);

			expect(valid).toBe(true);
		},
	);

	test.each(["1.234,56", "R$ 10", "R$ 1.234.56", ""])(
		"%j is not a valid amount",
		(value) => {
			const valid = isValidBRL(value);

			expect(valid).toBe(false);
		},
	);
});
