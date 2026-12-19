import { describe, expect, test } from "vitest";

import { toTime } from "./toTime";

describe("toTime", () => {
	test("a UTC time shows as the local hour when the zone is behind UTC", () => {
		const utc = "2024-01-01T01:00:00.000Z";

		const text = toTime(utc);

		expect(text).toBe("22:00");
	});

	test.each([
		{ label: "null", input: null },
		{ label: "undefined", input: undefined },
		{ label: "an empty string", input: "" },
	])("$label shows as a dash", ({ input }) => {
		const text = toTime(input);

		expect(text).toBe("-");
	});
});
