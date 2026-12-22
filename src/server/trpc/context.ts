import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

import { getAuth } from "@/server/auth";
import { getDb } from "@/server/db";

/**
 * The context of every call: the session read from the request's cookie (`null`
 * when signed out or when the cookie doesn't verify), and the database.
 */
export const createContext = async ({
	req,
}: Pick<FetchCreateContextFnOptions, "req">) => ({
	session: await getAuth().api.getSession({ headers: req.headers }),
	db: getDb(),
});

export type Context = Awaited<ReturnType<typeof createContext>>;
