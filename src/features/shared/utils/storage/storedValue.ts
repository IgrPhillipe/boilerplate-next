type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();
// Values the browser refused to store (full or blocked storage), kept for this
// tab so what was set is still what is read.
const unsaved = new Map<string, string>();

/** The text kept under the key: a primitive, so it works as a stable snapshot. */
export const readRawValue = (key: string): string | null => {
	if (typeof window === "undefined") return null;

	const pending = unsaved.get(key);
	if (pending !== undefined) return pending;

	try {
		return window.localStorage.getItem(key);
	} catch {
		return null;
	}
};

export const parseStoredValue = <T>(raw: string | null, fallback: T): T => {
	if (!raw) return fallback;

	try {
		return JSON.parse(raw) as T;
	} catch {
		return fallback;
	}
};

export const readStoredValue = <T>(key: string, fallback: T): T =>
	parseStoredValue(readRawValue(key), fallback);

export const writeStoredValue = <T>(key: string, value: T): void => {
	if (typeof window === "undefined") return;

	// `undefined` has no JSON form: the empty text reads back as the fallback.
	const raw = JSON.stringify(value) ?? "";

	try {
		window.localStorage.setItem(key, raw);
		unsaved.delete(key);
	} catch {
		unsaved.set(key, raw);
	}

	for (const listener of listeners.get(key) ?? []) listener();
};

/** Writes a value, or what an updater makes of the one stored now. */
export const updateStoredValue = <T>(
	key: string,
	fallback: T,
	update: T | ((current: T) => T),
): void => {
	const value =
		update instanceof Function
			? update(readStoredValue(key, fallback))
			: update;

	writeStoredValue(key, value);
};

const isSessionArea = (area: Storage | null): boolean => {
	try {
		return Boolean(area) && area !== window.localStorage;
	} catch {
		return false;
	}
};

/** Calls the listener when the key changes, in this tab or in another one. */
export const subscribeToStoredValue = (
	key: string,
	listener: Listener,
): (() => void) => {
	// Nothing to stop listening to on the server.
	if (typeof window === "undefined") return () => undefined;

	const onStorage = (event: StorageEvent) => {
		// A null key means the other tab cleared the storage.
		if (event.key !== key && event.key !== null) return;
		if (isSessionArea(event.storageArea)) return;

		unsaved.delete(key);
		listener();
	};

	const forKey = listeners.get(key) ?? new Set<Listener>();
	listeners.set(key, forKey.add(listener));
	window.addEventListener("storage", onStorage);

	return () => {
		forKey.delete(listener);
		window.removeEventListener("storage", onStorage);
	};
};
