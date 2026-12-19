import { describe, expect, test } from "vitest";

import { toPercentage } from "./toPercentage";

describe("toPercentage", () => {
	test("a fraction shows as a whole percentage when no options are given", () => {
		const text = toPercentage(0.125);

		expect(text).toBe("13%");
	});

	test("the options override the defaults when given", () => {
		const text = toPercentage(0.125, { minimumFractionDigits: 1 });

		expect(text).toBe("12,5%");
	});
});
