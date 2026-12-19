import { describe, expect, test } from "vitest";

import { toZipCode } from "./toZipCode";

describe("toZipCode", () => {
	test.each([
		{ value: "12345678", expected: "12345-678", kind: "a CEP" },
		{ value: "12345-678", expected: "12345-678", kind: "formatted" },
		{ value: "1234", expected: "1234", kind: "too short for a CEP" },
	])("$value shows as $expected when it is $kind", ({ value, expected }) => {
		const text = toZipCode(value);

		expect(text).toBe(expected);
	});

	test.each([null, undefined, ""])(
		"%j shows as a dash when there is no CEP",
		(value) => {
			const text = toZipCode(value);

			expect(text).toBe("-");
		},
	);
});
