import { isServer, QueryClient } from "@tanstack/react-query";

const makeQueryClient = () =>
	new QueryClient({
		defaultOptions: {
			queries: { staleTime: 60_000, retry: 1 },
		},
	});

let browserQueryClient: QueryClient | undefined;

/** New client per server request; one shared client in the browser. */
export const getQueryClient = () => {
	if (isServer) return makeQueryClient();
	browserQueryClient ??= makeQueryClient();
	return browserQueryClient;
};
