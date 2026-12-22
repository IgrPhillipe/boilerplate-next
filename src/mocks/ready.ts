import { AppConfig } from "@/config";

let markReady: () => void = () => undefined;

const ready = new Promise<void>((resolve) => {
	markReady = resolve;
});

/** Called by `MockWorker` once the worker answers, or fails to start. */
export const markMocksReady = () => markReady();

/**
 * What a call to an external API waits for, so none leaves before its mock
 * exists. It settles at once with mocking off and on the server, where there is
 * no worker.
 */
export const waitForMocks = () =>
	AppConfig.API_MOCKING && typeof window !== "undefined"
		? ready
		: Promise.resolve();
