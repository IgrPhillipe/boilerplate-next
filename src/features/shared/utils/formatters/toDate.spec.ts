import { afterEach, describe, expect, test, vi } from "vitest";

import { toDate } from "./toDate";

afterEach(() => {
	vi.unstubAllEnvs();
});

describe("toDate", () => {
	test("the zone is America/Sao_Paulo when the machine is in another one", () => {
		vi.stubEnv("TZ", "Asia/Tokyo");

		const text = toDate("2024-01-01T01:00:00.000Z");

		expect(text).toBe("31/12/2023");
	});

	test("the time shows in the zone given in the options", () => {
		const utc = "2024-01-01T01:00:00.000Z";

		const text = toDate(utc, { timeZone: "Asia/Tokyo" });

		expect(text).toBe("01/01/2024");
	});

	test("a date without a time doesn't move to the day before", () => {
		const dateOnly = "2024-01-01";

		const text = toDate(dateOnly, { timeZone: "America/Los_Angeles" });

		expect(text).toBe("01/01/2024");
	});

	test("a time without an offset shows as written", () => {
		const local = "2024-01-01T01:00:00";

		const text = toDate(local, { timeZone: "Asia/Tokyo" });

		expect(text).toBe("01/01/2024");
	});

	test.each([
		"abc",
		"2024-02-30",
		"2024-13-01T10:00:00Z",
		"2024-01-01T25:00:00Z",
		"01/02/2024",
	])("%j shows as a dash when it is not a date", (input) => {
		const text = toDate(input);

		expect(text).toBe("-");
	});

	test("a UTC time shows in the local time zone when the local day is earlier", () => {
		const utc = "2024-01-01T01:00:00.000Z";

		const text = toDate(utc);

		expect(text).toBe("31/12/2023");
	});

	test.each([
		{ label: "null", input: null },
		{ label: "undefined", input: undefined },
		{ label: "an empty string", input: "" },
	])("$label shows as a dash", ({ input }) => {
		const text = toDate(input);

		expect(text).toBe("-");
	});
});
