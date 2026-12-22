import { initTRPC, TRPCError } from "@trpc/server";
import { isKyError } from "ky";
import superjson from "superjson";
import { ZodError, z } from "zod";

import type { Context } from "./context";

/** What the client reads in place of the message of an internal error. */
const INTERNAL_ERROR_MESSAGE = "Internal server error";

const t = initTRPC.context<Context>().create({
	transformer: superjson,
	errorFormatter({ shape, error }) {
		// ky already retried it, so the client must not (`@/lib/retry`).
		const externalCallFailed = isKyError(error.cause);

		// A 500 is a bug or a failing dependency: its message and stack can hold
		// queries, hosts or values, so the client gets neither. `onError` logs it.
		if (error.code === "INTERNAL_SERVER_ERROR") {
			const { stack: _, ...data } = shape.data;
			return {
				...shape,
				message: INTERNAL_ERROR_MESSAGE,
				// An output that fails validation is a 500 with a ZodError cause.
				data: { ...data, zodError: null, externalCallFailed },
			};
		}

		return {
			...shape,
			data: {
				...shape.data,
				zodError:
					error.cause instanceof ZodError ? z.flattenError(error.cause) : null,
				externalCallFailed,
			},
		};
	},
});

export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
	if (!ctx.session) {
		throw new TRPCError({ code: "UNAUTHORIZED" });
	}
	return next({ ctx: { ...ctx, session: ctx.session } });
});
