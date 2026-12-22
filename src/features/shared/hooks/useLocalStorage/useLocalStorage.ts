"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

// The browser only sends `storage` to other tabs; this event tells the same one.
const CHANGE = "local-storage";

const readRaw = (key: string): string | null => {
	try {
		return window.localStorage.getItem(key);
	} catch {
		return null;
	}
};

const parse = <T>(raw: string | null, fallback: T): T => {
	try {
		return raw === null ? fallback : (JSON.parse(raw) as T);
	} catch {
		return fallback;
	}
};

const subscribe = (listener: () => void) => {
	window.addEventListener("storage", listener);
	window.addEventListener(CHANGE, listener);

	return () => {
		window.removeEventListener("storage", listener);
		window.removeEventListener(CHANGE, listener);
	};
};

const getServerSnapshot = () => null;

export const useLocalStorage = <T>(key: string, initialValue: T) => {
	// Kept from the first render under this key, so a literal passed inline
	// doesn't give a new value on every render.
	const [initial, setInitial] = useState({ key, value: initialValue });
	if (initial.key !== key) setInitial({ key, value: initialValue });
	const fallback = initial.key === key ? initial.value : initialValue;

	// The snapshot is the raw text: a parsed value would be new on every read.
	const raw = useSyncExternalStore(
		subscribe,
		() => readRaw(key),
		getServerSnapshot,
	);
	const value = useMemo(() => parse(raw, fallback), [raw, fallback]);

	const setValue = useCallback(
		(update: T | ((current: T) => T)) => {
			const next =
				update instanceof Function
					? update(parse(readRaw(key), fallback))
					: update;
			const text = JSON.stringify(next);

			try {
				window.localStorage.setItem(key, text);
				window.dispatchEvent(new Event(CHANGE));
			} catch {
				// No storage (server) or a refused write: the value stays as it was.
			}
		},
		[key, fallback],
	);

	return [value, setValue] as const;
};
