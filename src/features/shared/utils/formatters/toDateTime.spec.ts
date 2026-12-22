import { afterEach, describe, expect, test, vi } from "vitest";

import { toDateTime } from "./toDateTime";

afterEach(() => {
	vi.unstubAllEnvs();
});

describe("toDateTime", () => {
	test("the zone is America/Sao_Paulo when the machine is in another one", () => {
		vi.stubEnv("TZ", "Asia/Tokyo");

		const text = toDateTime("2024-01-01T01:00:00.000Z");

		expect(text).toBe("31/12/2023 22:00");
	});

	test("the time is right when the machine's zone skips that hour", () => {
		vi.stubEnv("TZ", "America/New_York");

		const text = toDateTime("2026-03-08T05:30:00Z");

		expect(text).toBe("08/03/2026 02:30");
	});

	test.each([
		"2024-01-01T10:00:00-03",
		"2024-01-01 13:00:00+00",
		"2024-01-01 10:00-0300",
	])("%j is read as an instant, however its offset is written", (input) => {
		const text = toDateTime(input);

		expect(text).toBe("01/01/2024 10:00");
	});

	test.each([
		{ instant: "0202-05-01T12:00:00Z", expected: "01/05/0202 08:53" },
		{ instant: "9999-12-31T23:59:59-05:00", expected: "01/01/10000 01:59" },
	])("$instant shows as $expected", ({ instant, expected }) => {
		const text = toDateTime(instant);

		expect(text).toBe(expected);
	});

	test("the time shows in the zone given in the options", () => {
		const utc = "2024-01-01T01:00:00.000Z";

		const text = toDateTime(utc, { timeZone: "Asia/Tokyo" });

		expect(text).toBe("01/01/2024 10:00");
	});

	test("a date without a time doesn't move to the day before", () => {
		const dateOnly = "2024-01-01";

		const text = toDateTime(dateOnly, { timeZone: "America/Los_Angeles" });

		expect(text).toBe("01/01/2024 00:00");
	});

	test("a time without an offset shows as written", () => {
		const local = "2024-01-01T01:00:00";

		const text = toDateTime(local, { timeZone: "Asia/Tokyo" });

		expect(text).toBe("01/01/2024 01:00");
	});

	test.each([
		"abc",
		"2024-02-30",
		"2024-13-01T10:00:00Z",
		"2024-01-01T25:00:00Z",
		"01/02/2024",
	])("%j shows as a dash when it is not a date", (input) => {
		const text = toDateTime(input);

		expect(text).toBe("-");
	});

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
