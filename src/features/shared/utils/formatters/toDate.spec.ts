import { describe, expect, test } from "vitest";

import { toDate } from "./toDate";

describe("toDate", () => {
	test("a date shows as day, month and year", () => {
		const shown = toDate("2026-01-15T12:00:00-03:00");

		expect(shown).toBe("15/01/2026");
	});

	test("a missing date shows as a dash", () => {
		const shown = toDate(null);

		expect(shown).toBe("-");
	});
});
