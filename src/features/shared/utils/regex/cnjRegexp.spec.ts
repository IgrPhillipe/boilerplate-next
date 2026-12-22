import { describe, expect, test } from "vitest";

import { isValidCNJ } from "./cnjRegexp";
import * as regex from "./index";

describe("isValidCNJ", () => {
	test("a process number is valid when it is in the CNJ mask", () => {
		const valid = isValidCNJ("0001234-56.2026.8.26.0100");

		expect(valid).toBe(true);
	});

	test.each([
		["00012345620268260100", "no mask"],
		["0001234-56.2026.8.26.010", "a short last group"],
		["0001234-56.2026.8.26", "no last group"],
		[" 0001234-56.2026.8.26.0100", "a leading space"],
		["000123A-56.2026.8.26.0100", "a letter"],
		["", "nothing"],
	])("%j is invalid when it has %s", (input) => {
		const valid = isValidCNJ(input);

		expect(valid).toBe(false);
	});
});

describe("regex barrel", () => {
	test("cnjRegexp is exported when imported from the folder", () => {
		const names = Object.keys(regex);

		expect(names).toContain("cnjRegexp");
	});
});
