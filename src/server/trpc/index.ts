import { initTRPC, TRPCError } from "@trpc/server";
import { isKyError } from "ky";
import superjson from "superjson";
import { ZodError, z } from "zod";

import { causeChain } from "./causeChain";
import type { Context } from "./context";

/** What a client reads in place of a message no author wrote for it. */
const genericMessage = (code: TRPCError["code"]) => {
	const words = code.toLowerCase().replaceAll("_", " ");
	return words.charAt(0).toUpperCase() + words.slice(1);
};

/** The procedure's input failed its Zod schema: the client is told which field. */
const isInputError = ({ code, cause }: TRPCError) =>
	code === "BAD_REQUEST" && cause instanceof ZodError;

/**
 * An error created with a `cause` and no `message` takes the cause's one, which
 * can hold an internal URL, a key or a query. tRPC does the same when it wraps
 * what a parser or a `createContext` throws.
 */
const isMessageFromCause = ({ cause, message }: TRPCError) =>
	causeChain(cause).some((link) => link.message === message);

/** The message of a failed call that may leave the server. */
export const publicMessageOf = (error: TRPCError) =>
	error.code === "INTERNAL_SERVER_ERROR" ||
	(!isInputError(error) && isMessageFromCause(error))
		? genericMessage(error.code)
		: error.message;

const t = initTRPC.context<Context>().create({
	transformer: superjson,
	errorFormatter({ shape, error }) {
		// ky already retried it, so the client must not (`@/lib/retry`), however
		// many errors wrap it.
		const externalCallFailed = causeChain(error.cause).some(isKyError);

		const message = publicMessageOf(error);
		const data = {
			...shape.data,
			// An output that fails validation is a ZodError too, and says nothing.
			zodError: isInputError(error)
				? z.flattenError(error.cause as ZodError)
				: null,
			externalCallFailed,
		};

		// A 500 is a bug or a failing dependency, and a replaced message is one the
		// stack repeats: neither sends its stack. `onError` logs them.
		if (error.code === "INTERNAL_SERVER_ERROR" || message !== shape.message) {
			const { stack: _, ...rest } = data;
			return { ...shape, message, data: rest };
		}

		return { ...shape, data };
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
