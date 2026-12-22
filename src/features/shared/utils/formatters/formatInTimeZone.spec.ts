import { afterEach, describe, expect, test, vi } from "vitest";

import { formatInTimeZone } from "./formatInTimeZone";

afterEach(() => {
	vi.unstubAllEnvs();
});

describe("formatInTimeZone", () => {
	test.each([
		{ date: "2024-01-01", expected: "01/01/2024 00:00" },
		{ date: "2024-01-01T01:00:00Z", expected: "31/12/2023 22:00" },
		{ date: "2024-02-30", expected: "-" },
		{ date: "01/02/2024", expected: "-" },
		{ date: undefined, expected: "-" },
	])("$date shows as $expected on a Tokyo machine", ({ date, expected }) => {
		vi.stubEnv("TZ", "Asia/Tokyo");

		const text = formatInTimeZone({ date, format: "DD/MM/YYYY HH:mm" });

		expect(text).toBe(expected);
	});
});
