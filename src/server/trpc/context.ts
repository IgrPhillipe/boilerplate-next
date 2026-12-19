import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

import type { Session } from "@/server/auth";
import { auth } from "@/server/auth";
import type { SessionReader } from "@/server/auth/session";
import db from "@/server/db";

type Db = typeof db;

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

export const createContext = buildCreateContext({ auth, db });

export type Context = Awaited<ReturnType<typeof createContext>>;
