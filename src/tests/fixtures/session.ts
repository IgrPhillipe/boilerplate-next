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

/** A tRPC context with no database: enough for procedures that don't read data. */
export const buildContext = (session: Session | null): Context => ({
	session,
	db: {} as Context["db"],
});
