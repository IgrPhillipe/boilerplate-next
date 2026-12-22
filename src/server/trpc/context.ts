import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

import type { Session } from "@/server/auth";
import { getAuth } from "@/server/auth";
import type { SessionReader } from "@/server/auth/session";
import { getDb } from "@/server/db";

type Db = ReturnType<typeof getDb>;

/**
 * Builds the context of every call: the session read from the request's cookie
 * through `auth` (`null` when signed out or when the cookie doesn't verify), and
 * the database. Contracts build it with a test auth and the test database.
 */
export const buildCreateContext =
	({ auth, db }: { auth: SessionReader<Session>; db: Db }) =>
	async ({ req }: Pick<FetchCreateContextFnOptions, "req">) => ({
		session: await auth.api.getSession({ headers: req.headers }),
		db,
	});

/** The app's context, on its own auth instance and database. */
export const createContext = (
	options: Pick<FetchCreateContextFnOptions, "req">,
) => buildCreateContext({ auth: getAuth(), db: getDb() })(options);

export type Context = Awaited<ReturnType<typeof createContext>>;
