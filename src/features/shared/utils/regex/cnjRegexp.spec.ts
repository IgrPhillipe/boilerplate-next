import { describe, expect, test } from "vitest";

import { isValidCNJ } from "./cnjRegexp";

describe("isValidCNJ", () => {
	test("a case number in the CNJ format is valid", () => {
		const valid = isValidCNJ("0001234-56.2026.8.26.0100");

		expect(valid).toBe(true);
	});

	test.each(["00012345620268260100", "0001234-56.2026.8.26", ""])(
		"%j is not a valid case number",
		(value) => {
			const valid = isValidCNJ(value);

			expect(valid).toBe(false);
		},
	);
});
