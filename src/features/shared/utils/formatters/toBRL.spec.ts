import { describe, expect, test } from "vitest";

import { toBRL } from "./toBRL";

describe("toBRL", () => {
	test("an amount shows with the real sign, dots and a decimal comma", () => {
		const shown = toBRL(1234.5);

		expect(shown).toBe("R$ 1.234,50");
	});

	test("options override the defaults when given", () => {
		const shown = toBRL(1234.5, { maximumFractionDigits: 0 });

		expect(shown).toBe("R$ 1.235");
	});
});
