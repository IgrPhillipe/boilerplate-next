import { describe, expect, test } from "vitest";

import { toPercentage } from "./toPercentage";

describe("toPercentage", () => {
	test("a fraction shows as a percentage with a decimal comma", () => {
		const shown = toPercentage(0.125, { minimumFractionDigits: 1 });

		expect(shown).toBe("12,5%");
	});
});
