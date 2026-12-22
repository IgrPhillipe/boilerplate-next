import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
	readStoredValue,
	subscribeToStoredValue,
	updateStoredValue,
	writeStoredValue,
} from "./storedValue";

// A window of our own, so the spec runs the same with and without jsdom.
const createStorage = () => {
	const items = new Map<string, string>();

	return {
		getItem: (key: string) => items.get(key) ?? null,
		setItem: (key: string, value: string) => {
			items.set(key, value);
		},
		clear: () => {
			items.clear();
		},
	};
};

const createWindow = () =>
	Object.assign(new EventTarget(), { localStorage: createStorage() });

const refuse = () => {
	throw new DOMException("denied", "QuotaExceededError");
};

const changeInAnotherTab = (key: string | null) =>
	window.dispatchEvent(Object.assign(new Event("storage"), { key }));

beforeEach(() => {
	vi.stubGlobal("window", createWindow());
});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("readStoredValue", () => {
	test("returns the fallback when nothing is stored under the key", () => {
		const key = "absent";

		const value = readStoredValue(key, "light");

		expect(value).toBe("light");
	});

	test("returns the fallback when the stored value isn't valid JSON", () => {
		window.localStorage.setItem("broken", "{broken");

		const value = readStoredValue("broken", "light");

		expect(value).toBe("light");
	});

	test("returns the fallback when the storage refuses the read", () => {
		window.localStorage.getItem = refuse;

		const value = readStoredValue("blocked", "light");

		expect(value).toBe("light");
	});
});

describe("writeStoredValue", () => {
	test("the value reads back equal when read under the same key", () => {
		const filters = { status: "active", page: 2 };

		writeStoredValue("filters", filters);

		expect(readStoredValue("filters", {})).toEqual(filters);
	});

	test("undefined reads back as the fallback", () => {
		writeStoredValue("cleared", "dark");

		writeStoredValue("cleared", undefined);

		expect(readStoredValue("cleared", "light")).toBe("light");
	});

	test("the value still reads back when the storage refuses it", () => {
		window.localStorage.setItem = refuse;

		writeStoredValue("full", "dark");

		expect(readStoredValue("full", "light")).toBe("dark");
	});
});

describe("a value the storage refused", () => {
	const writeRefused = (key: string, value: string) => {
		const write = window.localStorage.setItem.bind(window.localStorage);
		window.localStorage.setItem = refuse;
		writeStoredValue(key, value);
		window.localStorage.setItem = write;
	};

	test("is dropped when a later write is stored, even of the old value", () => {
		writeStoredValue("retried", "old");
		writeRefused("retried", "new");

		writeStoredValue("retried", "old");

		expect(readStoredValue("retried", "none")).toBe("old");
	});

	test("is dropped when the storage is cleared", () => {
		writeStoredValue("wiped", "old");
		writeRefused("wiped", "new");

		window.localStorage.clear();

		expect(readStoredValue("wiped", "none")).toBe("none");
	});

	test("is dropped when the key is set without this module", () => {
		writeRefused("direct", "mine");

		window.localStorage.setItem("direct", JSON.stringify("theirs"));

		expect(readStoredValue("direct", "none")).toBe("theirs");
	});

	test("is dropped when another tab clears a key that held nothing", () => {
		writeRefused("empty", "mine");
		subscribeToStoredValue("empty", vi.fn());

		changeInAnotherTab(null);

		expect(readStoredValue("empty", "none")).toBe("none");
	});
});

describe("updateStoredValue", () => {
	test("each updater gets what the one before it stored", () => {
		const increment = (count: number) => count + 1;

		updateStoredValue("count", 0, increment);
		updateStoredValue("count", 0, increment);

		expect(readStoredValue("count", 0)).toBe(2);
	});

	test("stores a plain value as it is", () => {
		updateStoredValue("plain", "light", "dark");

		expect(readStoredValue("plain", "light")).toBe("dark");
	});
});

describe("subscribeToStoredValue", () => {
	test("the listener is called when the key is written in this tab", () => {
		const listener = vi.fn();
		subscribeToStoredValue("same-tab", listener);

		writeStoredValue("same-tab", "dark");

		expect(listener).toHaveBeenCalledOnce();
	});

	test.each([
		{ change: "the key changes", key: "other-tab" },
		{ change: "the storage is cleared", key: null },
	])("the listener is called when $change in another tab", ({ key }) => {
		const listener = vi.fn();
		subscribeToStoredValue("other-tab", listener);

		changeInAnotherTab(key);

		expect(listener).toHaveBeenCalledOnce();
	});

	test("the listener isn't called when the session storage changes", () => {
		const listener = vi.fn();
		subscribeToStoredValue("area", listener);

		window.dispatchEvent(
			Object.assign(new Event("storage"), { key: "area", storageArea: {} }),
		);

		expect(listener).not.toHaveBeenCalled();
	});

	test("the listener isn't called when another key changes", () => {
		const listener = vi.fn();
		subscribeToStoredValue("mine", listener);

		writeStoredValue("theirs", 1);
		changeInAnotherTab("theirs");

		expect(listener).not.toHaveBeenCalled();
	});

	test("the listener isn't called after it unsubscribes", () => {
		const listener = vi.fn();
		const unsubscribe = subscribeToStoredValue("left", listener);

		unsubscribe();
		writeStoredValue("left", 1);
		changeInAnotherTab("left");

		expect(listener).not.toHaveBeenCalled();
	});

	test("another tab's value wins over one this tab couldn't store", () => {
		const write = window.localStorage.setItem.bind(window.localStorage);
		window.localStorage.setItem = refuse;
		writeStoredValue("shared", "mine");
		subscribeToStoredValue("shared", vi.fn());
		write("shared", JSON.stringify("theirs"));

		changeInAnotherTab("shared");

		expect(readStoredValue("shared", "none")).toBe("theirs");
	});
});

describe("without a window", () => {
	beforeEach(() => {
		vi.stubGlobal("window", undefined);
	});

	test("reading returns the fallback when there is no window", () => {
		const value = readStoredValue("server", "light");

		expect(value).toBe("light");
	});

	test("writing does nothing when there is no window", () => {
		const writing = () => writeStoredValue("server", "dark");

		expect(writing).not.toThrow();
	});

	test("subscribing gives an unsubscribe that does nothing", () => {
		const unsubscribe = subscribeToStoredValue("server", vi.fn());

		expect(unsubscribe).not.toThrow();
	});
});
