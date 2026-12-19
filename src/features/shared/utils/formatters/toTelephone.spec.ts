import { describe, expect, test } from "vitest";

import { toTelephone } from "./toTelephone";

describe("toTelephone", () => {
	test.each([
		["1134567890", "(11) 3456-7890"],
		["11912345678", "(11) 91234-5678"],
		["+5511912345678", "+55 11 91234-5678"],
		["+551191234567", "+55 11 9123-4567"],
		["+551191234567890", "+55 11 9123456-7890"],
		["+11912345678", "+11912345678"],
		["+12345", "+12345"],
		["12345", "12345"],
		["", "-"],
		[null, "-"],
	])("%j shows as %s", (value, expected) => {
		const shown = toTelephone(value);

		expect(shown).toBe(expected);
	});
});
