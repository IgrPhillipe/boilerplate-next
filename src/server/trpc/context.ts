import { auth } from "@server/auth";
import { db } from "@server/db";
import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

export async function createContext(_opts: FetchCreateContextFnOptions) {
	const session = await auth();
	return { session, db };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
