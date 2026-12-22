import { TRPCClientError } from "@trpc/client";

/**
 * The retry policy, one layer per path: React Query retries tRPC queries (this
 * file), ky retries the GETs to external APIs (`./http.ts`), and mutations are
 * never retried.
 */
export const MAX_RETRIES = 2;

/** The statuses that may pass on another try; so may a network failure. */
export const RETRY_STATUSES = [408, 429, 500, 502, 503, 504];

/** The longest `Retry-After` a retry waits; a longer one is cut to this. */
export const MAX_RETRY_AFTER_MS = 5_000;

/**
 * A request that got no tRPC answer: the network failed (no `status`), or
 * something in front of the app answered for it, such as a gateway's HTML page.
 */
export class TransportError extends Error {
	readonly status?: number;
	readonly headers?: Headers;

	constructor(response?: Response, options?: ErrorOptions) {
		super(
			response
				? `The server answered ${response.status}`
				: "The network failed",
			options,
		);
		this.name = "TransportError";
		this.status = response?.status;
		this.headers = response?.headers;
	}
}

/** What the app's error formatter and tRPC put in an error's `data`. */
type ErrorData = { httpStatus?: number; externalCallFailed?: boolean };

/**
 * Only tRPC calls are retried here. Any other error, such as ky's, comes from a
 * layer that already retried (or from a bug), so a query that calls an external
 * API through `http` is sent by ky alone: 3 requests at most, not 9.
 */
const isRetriable = (error: unknown) => {
	if (!(error instanceof TRPCClientError)) return false;

	// Per call, since each call of a batched response has its own status.
	const data = error.data as ErrorData | undefined;
	if (data) {
		// A procedure whose own external call failed: ky already retried it.
		if (data.externalCallFailed) return false;
		return RETRY_STATUSES.includes(data.httpStatus ?? 0);
	}

	const { cause } = error;
	if (!(cause instanceof TransportError)) return false;
	return cause.status === undefined || RETRY_STATUSES.includes(cause.status);
};

/** React Query's `retry` for queries. */
export const shouldRetryQuery = (failureCount: number, error: unknown) =>
	failureCount < MAX_RETRIES && isRetriable(error);

/**
 * `Retry-After` in milliseconds: whole seconds or an HTTP date (which starts
 * with its weekday), cut to the maximum. Anything else is no header at all:
 * `Date.parse` alone reads `1.5` or `Try 5` as a date long gone.
 */
const retryAfterMs = (header: string | null | undefined) => {
	const value = header?.trim();
	if (!value) return undefined;

	let delay = Number.NaN;
	if (/^\d+$/.test(value)) delay = Number(value) * 1000;
	else if (/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)/.test(value))
		delay = Date.parse(value) - Date.now();
	if (Number.isNaN(delay)) return undefined;
	return Math.min(Math.max(delay, 0), MAX_RETRY_AFTER_MS);
};

const responseHeadersOf = (error: unknown) => {
	if (!(error instanceof TRPCClientError)) return undefined;
	if (error.cause instanceof TransportError) return error.cause.headers;
	const meta = error.meta as { response?: Response } | undefined;
	return meta?.response?.headers;
};

/** React Query's `retryDelay`: the server's `Retry-After`, else 1 s then 2 s. */
export const queryRetryDelay = (attempt: number, error: unknown) =>
	retryAfterMs(responseHeadersOf(error)?.get("Retry-After")) ??
	1000 * 2 ** attempt;
