import type { AnyTRPCRouter } from "@trpc/server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import type { SuperJSONResult } from "superjson";
import superjson from "superjson";

import { buildCreateContext, type Context } from "@/server/trpc/context";
import { buildTestAuth, type TestAuth } from "@/tests/fixtures/auth";
import { NO_DATABASE } from "@/tests/fixtures/session";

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
 * Calls a query through the same fetch adapter and context builder as
 * `/api/trpc`, in memory, and returns what the client would receive. The
 * session comes from the `headers` cookie, read by `auth` (by default an empty
 * test auth, so nobody is signed in); without `db`, the call has no database.
 */
export const callOverHttp = async ({
	router,
	path,
	input,
	headers,
	auth = buildTestAuth(),
	db = NO_DATABASE,
}: {
	router: AnyTRPCRouter;
	path: string;
	input: unknown;
	headers?: Headers;
	auth?: TestAuth;
	db?: Context["db"];
}): Promise<HttpResult> => {
	const query = encodeURIComponent(JSON.stringify(superjson.serialize(input)));
	const response = await fetchRequestHandler({
		endpoint: "/api/trpc",
		req: new Request(`http://app.test/api/trpc/${path}?input=${query}`, {
			headers,
		}),
		router,
		createContext: buildCreateContext({ auth, db }),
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
