import { isServer, QueryClient } from "@tanstack/react-query";
import { TRPCClientError } from "@trpc/client";

const MAX_RETRIES = 2;

/**
 * Only a tRPC query that got no tRPC answer (no `data`): the network failed, or
 * a gateway answered for the app. ky retries its own calls (`./http.ts`).
 */
const shouldRetryQuery = (failureCount: number, error: unknown) =>
	failureCount < MAX_RETRIES && error instanceof TRPCClientError && !error.data;

const makeQueryClient = () =>
	new QueryClient({
		defaultOptions: {
			queries: { staleTime: 60_000, retry: shouldRetryQuery },
			mutations: { retry: false },
		},
	});

let browserQueryClient: QueryClient | undefined;

/** New client per server request; one shared client in the browser. */
export const getQueryClient = () => {
	if (isServer) return makeQueryClient();
	browserQueryClient ??= makeQueryClient();
	return browserQueryClient;
};
