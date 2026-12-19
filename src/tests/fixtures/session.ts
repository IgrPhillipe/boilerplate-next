import type { Session } from "next-auth";
import { encode } from "next-auth/jwt";

import type { Context } from "@/server/trpc/context";
import { NOW } from "@/tests/fixtures/clock";
import { SERVER_ENV } from "@/tests/fixtures/env";

const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;

export const buildSession = (user: Partial<Session["user"]> = {}): Session => ({
	user: {
		id: "user-1",
		name: "Test User",
		email: "user-1@example.test",
		...user,
	},
	expires: new Date(NOW.getTime() + ONE_DAY_IN_MS).toISOString(),
});

/** Stands in for the database of a contract that has none: any use fails loudly. */
const NO_DATABASE = new Proxy(
	{},
	{
		get: (_target, property) => {
			throw new Error(
				`This context has no database (read "${String(property)}"): pass buildDb() to buildContext`,
			);
		},
	},
) as Context["db"];

/**
 * A tRPC context for a contract. Without `db`, it has none, which is enough for
 * procedures that don't read data; pass `buildDb()` for the ones that do.
 */
export const buildContext = (
	session: Session | null,
	db: Context["db"] = NO_DATABASE,
): Context => ({ session, db });

const SESSION_COOKIE = "authjs.session-token";

/**
 * The `Cookie` header of a signed-in request, as Auth.js writes it over HTTP.
 * Signed with the test secret, unless `secret` says otherwise; it lasts 30 days, unless `maxAge` says otherwise.
 */
export const buildSessionCookie = async ({
	userId = "user-1",
	secret = SERVER_ENV.AUTH_SECRET,
	maxAge,
}: {
	userId?: string;
	secret?: string;
	/** Seconds the session lasts from now; negative makes an expired one. */
	maxAge?: number;
} = {}) => {
	const token = await encode({
		token: { sub: userId },
		secret,
		maxAge,
		salt: SESSION_COOKIE,
	});

	return `${SESSION_COOKIE}=${token}`;
};
