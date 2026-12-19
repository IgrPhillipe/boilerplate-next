import { describe, expect, test } from "vitest";

import { toBRL } from "./toBRL";

describe("toBRL", () => {
	test.each([
		{ value: 1234.56, expected: "R$ 1.234,56" },
		{ value: -0.5, expected: "-R$ 0,50" },
		{ value: 0.005, expected: "R$ 0,01" },
	])("$value shows as $expected", ({ value, expected }) => {
		const text = toBRL(value);

		expect(text).toBe(expected);
	});

	test("the options override the defaults when given", () => {
		const text = toBRL(1234.5, { maximumFractionDigits: 0 });

		expect(text).toBe("R$ 1.235");
	});
});
