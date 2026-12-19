import { describe, expect, test } from "vitest";

import { toDateTime } from "./toDateTime";

describe("toDateTime", () => {
	test("a UTC instant shows in the local time zone", () => {
		const shown = toDateTime("2026-01-15T01:30:00Z");

		expect(shown).toBe("14/01/2026 22:30");
	});

	test("a missing date shows as a dash", () => {
		const shown = toDateTime(undefined);

		expect(shown).toBe("-");
	});
});
