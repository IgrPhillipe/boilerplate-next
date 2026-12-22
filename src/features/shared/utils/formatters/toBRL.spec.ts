import { describe, expect, test } from "vitest";

import { toBRL } from "./toBRL";

describe("toBRL", () => {
	test.each([
		{ value: 1234.56, expected: "R$\u00a01.234,56" },
		{ value: -0.5, expected: "-R$\u00a00,50" },
		{ value: 0.005, expected: "R$\u00a00,01" },
	])("$value shows as $expected", ({ value, expected }) => {
		const text = toBRL(value);

		expect(text).toBe(expected);
	});
});
