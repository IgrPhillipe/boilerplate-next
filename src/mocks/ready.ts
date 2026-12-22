import { AppConfig } from "@/config";

/** How long a call waits for the worker before it goes on without it. */
const MOCK_WAIT_LIMIT_MS = 10_000;

let markReady: () => void = () => undefined;

const ready = new Promise<void>((resolve) => {
	markReady = resolve;
});

/** Called by `MockWorker` once the worker answers, or fails to start. */
export const markMocksReady = () => markReady();

/**
 * What a call to an external API waits for, so none leaves before its mock
 * exists. It settles at once with mocking off and on the server, where there is
 * no worker. A worker that never answers holds calls for 10 s, then they go on
 * with a warning.
 */
export const waitForMocks = () => {
	if (!AppConfig.API_MOCKING || typeof window === "undefined") {
		return Promise.resolve();
	}

	const limit = setTimeout(() => {
		console.warn("[MSW] The worker didn't answer: calls go out without it.");
		markReady();
	}, MOCK_WAIT_LIMIT_MS);
	return ready.finally(() => clearTimeout(limit));
};
