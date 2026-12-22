import ky from "ky";

import { AppConfig } from "@/config";
import { waitForMocks } from "@/mocks/ready";

import { MAX_RETRIES, MAX_RETRY_AFTER_MS, RETRY_STATUSES } from "./retry";

/**
 * The client for external APIs; the app's own API is tRPC (`./trpc.ts`). It is
 * the only retry layer of those calls (`./retry.ts`): a GET that fails on the
 * network or with a retriable status is sent twice more, after the response's
 * `Retry-After` or ky's backoff (0.3 s, 0.6 s). Other methods and timeouts are
 * not retried. Each API takes its own prefix with `http.extend({ prefix })`.
 * With mocking on, a browser call waits for the mock worker.
 */
export const http = ky.create({
	prefix: AppConfig.API_URL,
	// Resolve a relative API_URL (the default "/api") against the current page.
	// Browsers do this on their own; jsdom and other DOM shims need it spelled out.
	baseUrl: globalThis.location?.href,
	timeout: 30_000,
	hooks: { beforeRequest: [() => waitForMocks()] },
	retry: {
		limit: MAX_RETRIES,
		methods: ["get"],
		statusCodes: RETRY_STATUSES,
		afterStatusCodes: RETRY_STATUSES,
		maxRetryAfter: MAX_RETRY_AFTER_MS,
	},
});
