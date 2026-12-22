import { vi } from "vitest";

/**
 * Runs a call that may wait between tries to its end, on faked timers, and
 * returns what it resolved or rejected with. Fake `setTimeout` first.
 */
export const settle = async <T>(call: Promise<T>) => {
	const outcome = call.then(
		(value) => ({ value, error: undefined }),
		(error: unknown) => ({ value: undefined, error }),
	);
	await vi.runAllTimersAsync();
	return outcome;
};

/** The milliseconds between each request and the one before it. */
export const gapsOf = (times: number[]) =>
	times.slice(1).map((time, index) => time - times[index]);
