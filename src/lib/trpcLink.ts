import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";

import type { AppRouter } from "@/server/trpc/routers/app";

import { TransportError } from "./retry";
import { trpcUrl } from "./trpcUrl";

/** One result of tRPC, or one error as superjson sends it. */
const isTrpcItem = (item: unknown) => {
	if (typeof item !== "object" || item === null) return false;
	const { result, error } = item as {
		result?: unknown;
		error?: { json?: { code?: unknown } };
	};
	return (
		(typeof result === "object" && result !== null) ||
		typeof error?.json?.code === "number"
	);
};

/**
 * Whether `body` is an answer of tRPC (one item, or a batch of them). A gateway
 * can answer JSON too, so the content type doesn't tell.
 */
const isTrpcAnswer = (body: string) => {
	try {
		const items = [JSON.parse(body) as unknown].flat();
		return items.length > 0 && items.every(isTrpcItem);
	} catch {
		return false;
	}
};

/**
 * `fetch` that names the failures tRPC can't: with no tRPC answer, the client
 * error carries no status, so the retry policy couldn't tell them apart.
 */
const buildTransportFetch =
	(send: typeof fetch) =>
	async (input: RequestInfo | URL, init?: RequestInit) => {
		let response: Response;
		let body: string;
		try {
			response = await send(input, init);
			body = await response.clone().text();
		} catch (cause) {
			// `fetch` and the body reject with a TypeError when the network fails or
			// cuts the response; an abort isn't one.
			if (cause instanceof TypeError)
				throw new TransportError(undefined, { cause });
			throw cause;
		}

		if (!response.ok && !isTrpcAnswer(body)) {
			throw new TransportError(response);
		}
		return response;
	};

/** The app's link to `/api/trpc`; a test passes its own `fetch`. */
export const buildTrpcLink = ({
	fetch: send = (input, init) => globalThis.fetch(input, init),
}: {
	fetch?: typeof fetch;
} = {}) =>
	httpBatchLink<AppRouter>({
		url: trpcUrl(),
		transformer: superjson,
		fetch: buildTransportFetch(send),
	});
