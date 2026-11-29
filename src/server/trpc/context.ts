import { auth } from "@server/auth";
import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

import db from "@/server/db";

export const createContext = async (_opts: FetchCreateContextFnOptions) => {
	const session = await auth();
	return { session, db };
};

export type Context = Awaited<ReturnType<typeof createContext>>;
