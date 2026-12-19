import { describe, expect, test } from "vitest";

import { centsToNumber } from "./centsToNumber";

describe("centsToNumber", () => {
	test.each([
		[12345, 123.45],
		[5, 0.05],
		[0, 0],
	])("%d cents are %d", (cents, expected) => {
		const amount = centsToNumber(cents);

		expect(amount).toBe(expected);
	});
});
