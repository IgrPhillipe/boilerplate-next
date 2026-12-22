import { describe, expect, test } from "vitest";

import { getDb } from "@/server/db";

describe("getDb", () => {
	test("every caller gets the same client", () => {
		const first = getDb();

		const second = getDb();

		expect(second).toBe(first);
	});
});
