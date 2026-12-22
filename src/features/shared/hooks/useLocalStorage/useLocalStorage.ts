"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

import {
	parseStoredValue,
	readRawValue,
	subscribeToStoredValue,
	updateStoredValue,
} from "@/features/shared/utils/storage";

const getServerSnapshot = () => null;

export const useLocalStorage = <T>(key: string, initialValue: T) => {
	// The initial value of the first render under this key, so a literal passed
	// inline doesn't give a new value on every render.
	const [initial, setInitial] = useState({ key, value: initialValue });
	if (initial.key !== key) setInitial({ key, value: initialValue });
	const fallback = initial.key === key ? initial.value : initialValue;

	const subscribe = useCallback(
		(listener: () => void) => subscribeToStoredValue(key, listener),
		[key],
	);
	// The server and the hydration render see the initial value; the stored one
	// comes right after.
	const raw = useSyncExternalStore(
		subscribe,
		() => readRawValue(key),
		getServerSnapshot,
	);
	const value = useMemo(() => parseStoredValue(raw, fallback), [raw, fallback]);

	const setValue = useCallback(
		(update: T | ((current: T) => T)) =>
			updateStoredValue(key, fallback, update),
		[key, fallback],
	);

	return [value, setValue] as const;
};
