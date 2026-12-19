import { describe, expect, test } from "vitest";

import { isValidEmail } from "./emailRegexp";

describe("isValidEmail", () => {
	test("an address with a local part, an @ and a dotted domain is valid", () => {
		const valid = isValidEmail("ana@example.test");

		expect(valid).toBe(true);
	});

	test.each(["ana", "ana@example", "@example.test", "ana @example.test", ""])(
		"%j is not a valid address",
		(value) => {
			const valid = isValidEmail(value);

			expect(valid).toBe(false);
		},
	);
});
