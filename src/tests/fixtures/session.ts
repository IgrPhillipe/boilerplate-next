import type { Session } from "@/server/auth";
import type { Context } from "@/server/trpc/context";
import { NOW } from "@/tests/fixtures/clock";

const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000;

/** A signed-in session as Better Auth returns it, for contracts that don't go through a cookie. */
export const buildSession = ({
	id = "user-1",
	...user
}: Partial<Session["user"]> = {}): Session => ({
	user: {
		id,
		name: "Test User",
		email: `${id}@example.test`,
		emailVerified: true,
		image: null,
		createdAt: NOW,
		updatedAt: NOW,
		...user,
	},
	session: {
		id: `session-of-${id}`,
		token: "fake-session-token",
		userId: id,
		expiresAt: new Date(NOW.getTime() + SEVEN_DAYS_IN_MS),
		ipAddress: null,
		userAgent: null,
		createdAt: NOW,
		updatedAt: NOW,
	},
});

/** Stands in for the database of a contract that has none: any use fails loudly. */
export const NO_DATABASE = new Proxy(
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
