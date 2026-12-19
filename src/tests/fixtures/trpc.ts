import type { AnyTRPCRouter } from "@trpc/server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import type { Session } from "next-auth";
import type { SuperJSONResult } from "superjson";
import superjson from "superjson";

import { buildContext } from "@/tests/fixtures/session";

type ErrorShape = {
	message: string;
	data: {
		code: string;
		zodError: { fieldErrors: Record<string, string[]> } | null;
	};
};

/** What a client receives: a success carries `data`, a failure carries `error`. */
type HttpResult = {
	status: number;
	data?: unknown;
	error?: ErrorShape;
};

/**
 * Calls a query through the same fetch adapter as `/api/trpc`, in memory, and
 * returns what the client would receive. Without a `session`, nobody is signed in.
 */
export const callOverHttp = async ({
	router,
	path,
	input,
	session = null,
}: {
	router: AnyTRPCRouter;
	path: string;
	input: unknown;
	session?: Session | null;
}): Promise<HttpResult> => {
	const query = encodeURIComponent(JSON.stringify(superjson.serialize(input)));
	const response = await fetchRequestHandler({
		endpoint: "/api/trpc",
		req: new Request(`http://app.test/api/trpc/${path}?input=${query}`),
		router,
		createContext: () => buildContext(session),
	});
	const body = (await response.json()) as {
		result?: { data: SuperJSONResult };
		error?: { json: ErrorShape };
	};

	return {
		status: response.status,
		data: body.result && superjson.deserialize(body.result.data),
		error: body.error?.json,
	};
};
