import { describe, expect, test } from "vitest";

import { isValidPhone } from "./phoneRegexp";

describe("isValidPhone", () => {
	test.each(["(11) 91234-5678", "(11) 1234-5678", "(11)91234-5678"])(
		"%s is a valid phone",
		(value) => {
			const valid = isValidPhone(value);

			expect(valid).toBe(true);
		},
	);

	test.each(["11912345678", "(11) 123-45678", "(1) 91234-5678", ""])(
		"%j is not a valid phone",
		(value) => {
			const valid = isValidPhone(value);

			expect(valid).toBe(false);
		},
	);
});
