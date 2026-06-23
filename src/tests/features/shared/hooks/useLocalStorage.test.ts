import { useLocalStorage } from "@features/shared";
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

describe("useLocalStorage", () => {
	afterEach(() => {
		localStorage.clear();
	});

	it("returns initial value when key absent", () => {
		const { result } = renderHook(() => useLocalStorage("key", "default"));
		expect(result.current[0]).toBe("default");
	});

	it("persists value to localStorage", () => {
		const { result } = renderHook(() => useLocalStorage("key", "default"));
		act(() => {
			result.current[1]("new-value");
		});
		expect(result.current[0]).toBe("new-value");
		expect(localStorage.getItem("key")).toBe(JSON.stringify("new-value"));
	});

	it("reads existing localStorage value on mount", () => {
		localStorage.setItem("key", JSON.stringify("stored"));
		const { result } = renderHook(() => useLocalStorage("key", "default"));
		expect(result.current[0]).toBe("stored");
	});
});
