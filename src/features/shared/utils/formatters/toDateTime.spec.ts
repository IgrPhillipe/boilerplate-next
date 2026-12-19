import { describe, expect, test } from "vitest";

import { toDateTime } from "./toDateTime";

describe("toDateTime", () => {
	test("a UTC time shows in the local time zone when the local day is earlier", () => {
		const utc = "2024-01-01T01:00:00.000Z";

		const text = toDateTime(utc);

		expect(text).toBe("31/12/2023 22:00");
	});

	test.each([
		{ label: "null", input: null },
		{ label: "undefined", input: undefined },
		{ label: "an empty string", input: "" },
	])("$label shows as a dash", ({ input }) => {
		const text = toDateTime(input);

		expect(text).toBe("-");
	});
});
