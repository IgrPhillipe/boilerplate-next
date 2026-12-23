import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError, z } from "zod";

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
 * The message of a failed call that may leave the server. tRPC gives an error
 * its cause's message, which can hold an internal URL, a key or a query, so only
 * an error thrown without a `cause` keeps its own.
 */
export const publicMessageOf = (error: TRPCError) =>
	error.code === "INTERNAL_SERVER_ERROR" ||
	(error.cause && !isInputError(error))
		? genericMessage(error.code)
		: error.message;

const t = initTRPC.context<Context>().create({
	transformer: superjson,
	errorFormatter({ shape, error }) {
		// The stack repeats the message; `onError` logs it.
		const { stack: _, ...data } = shape.data;
		return {
			...shape,
			message: publicMessageOf(error),
			data: {
				...data,
				zodError: isInputError(error)
					? z.flattenError(error.cause as ZodError)
					: null,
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
