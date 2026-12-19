import { describe, expect, test } from "vitest";

import { toTime } from "./toTime";

describe("toTime", () => {
	test("a UTC instant shows its local hour and minute", () => {
		const shown = toTime("2026-01-15T15:45:00Z");

		expect(shown).toBe("12:45");
	});

	test("a missing date shows as a dash", () => {
		const shown = toTime("");

		expect(shown).toBe("-");
	});
});
