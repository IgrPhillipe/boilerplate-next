import "server-only";

import { getSession } from "@/server/auth";
import { getDb } from "@/server/db";
import { createCallerFactory } from "@/server/trpc";
import { reportCallerError } from "@/server/trpc/logTrpcError";
import { appRouter } from "@/server/trpc/routers/app";

const createCaller = createCallerFactory(appRouter);

/**
 * The app router for Server Components and actions: the same procedures and
 * checks, called directly, with no HTTP request. The session is the one of the
 * request being rendered, read once per render. A failed call is logged as one
 * over HTTP is.
 */
export const getCaller = async () =>
	createCaller(
		{ session: await getSession(), db: getDb() },
		{ onError: reportCallerError },
	);
