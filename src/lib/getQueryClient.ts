import { isServer, QueryClient } from "@tanstack/react-query";

import { queryRetryDelay, shouldRetryQuery } from "./retry";

const makeQueryClient = () =>
	new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 60_000,
				retry: shouldRetryQuery,
				retryDelay: queryRetryDelay,
			},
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
