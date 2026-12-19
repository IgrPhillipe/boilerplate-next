import { describe, expect, test } from "vitest";

import { toSearchParams } from "./toSearchParams";

describe("toSearchParams", () => {
	test("values become params and arrays repeat their key", () => {
		const params = toSearchParams({ q: "a b", page: 2, tag: ["x", "y"] });

		expect(params.toString()).toBe("q=a+b&page=2&tag=x&tag=y");
	});

	test("null and undefined values are left out", () => {
		const params = toSearchParams({ q: null, page: undefined, open: false });

		expect(params.toString()).toBe("open=false");
	});
});
