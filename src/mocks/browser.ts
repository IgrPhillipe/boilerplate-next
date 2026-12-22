import { HttpResponse, http } from "msw";
import { setupWorker } from "msw/browser";

import { AppConfig } from "@/config";

import { MOCK_FAILURES_KEY, type MockFailure } from "./failures";
import { handlers } from "./handlers";
import { refuseUnhandledApiCall } from "./refuseUnhandledApiCall";

/** The calls a journey asked to fail through the test app's `failWith`. */
const readFailures = (): MockFailure[] =>
	JSON.parse(localStorage.getItem(MOCK_FAILURES_KEY) ?? "[]") as MockFailure[];

const failureHandlers = readFailures().map(({ method, path, status, code }) =>
	http[method](`${AppConfig.API_URL}/${path}`, () =>
		HttpResponse.json({ code }, { status }),
	),
);

// Failures come first, so they win over the regular handlers.
const worker = setupWorker(...failureHandlers, ...handlers);

export const startWorker = () =>
	worker.start({ onUnhandledFrame: refuseUnhandledApiCall });
