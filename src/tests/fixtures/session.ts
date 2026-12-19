import type { Session } from "next-auth";

import type { Context } from "@/server/trpc/context";
import { NOW } from "@/tests/fixtures/clock";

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
