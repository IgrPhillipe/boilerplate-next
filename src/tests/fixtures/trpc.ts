import type { AnyTRPCRouter } from "@trpc/server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import superjson from "superjson";

import { buildContext } from "@/tests/fixtures/session";

type ErrorShape = {
	message: string;
	data: {
		code: string;
		zodError: { fieldErrors: Record<string, string[]> } | null;
	};
};

/**
 * Calls a query through the same fetch adapter as `/api/trpc`, in memory and
 * without a session, and returns the error the client would receive.
 */
export const callOverHttp = async ({
	router,
	path,
	input,
}: {
	router: AnyTRPCRouter;
	path: string;
	input: unknown;
}): Promise<ErrorShape> => {
	const query = encodeURIComponent(JSON.stringify(superjson.serialize(input)));
	const response = await fetchRequestHandler({
		endpoint: "/api/trpc",
		req: new Request(`http://app.test/api/trpc/${path}?input=${query}`),
		router,
		createContext: () => buildContext(null),
	});
	const body = (await response.json()) as { error: { json: ErrorShape } };

	return body.error.json;
};
