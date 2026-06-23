import { cn } from "@lib/utils";
import { describe, expect, it } from "vitest";

describe("cn", () => {
	it("merges class names", () => {
		expect(cn("foo", "bar")).toBe("foo bar");
	});

	it("handles conditional classes", () => {
		const isActive = false;
		expect(cn("base", isActive && "skip", "include")).toBe("base include");
	});

	it("resolves tailwind conflicts - last wins", () => {
		expect(cn("p-4", "p-8")).toBe("p-8");
	});

	it("handles undefined/null inputs", () => {
		expect(cn("foo", undefined, null, "bar")).toBe("foo bar");
	});
});
