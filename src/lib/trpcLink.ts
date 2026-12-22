import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";

import type { AppRouter } from "@/server/trpc/routers/app";

import { TransportError } from "./retry";
import { trpcUrl } from "./trpcUrl";

/**
 * `fetch` that names the failures tRPC can't: with no tRPC answer, the client
 * error carries no status, so the retry policy couldn't tell them apart.
 */
const buildTransportFetch =
	(send: typeof fetch) =>
	async (input: RequestInfo | URL, init?: RequestInit) => {
		let response: Response;
		try {
			response = await send(input, init);
		} catch (cause) {
			// `fetch` rejects with a TypeError when the network fails; an abort isn't one.
			if (cause instanceof TypeError)
				throw new TransportError(undefined, { cause });
			throw cause;
		}

		const type = response.headers.get("content-type") ?? "";
		if (!response.ok && !type.includes("application/json")) {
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
