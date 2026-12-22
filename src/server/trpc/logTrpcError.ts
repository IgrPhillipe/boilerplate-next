import type { TRPCError } from "@trpc/server";

/**
 * The stack frames of an error, without its message: a message can quote the
 * input, a query with its values or a connection string.
 */
const framesOf = ({ stack, message }: Error) =>
	(stack ?? "")
		.replace(message, "")
		.split("\n")
		.filter((line) => /^\s+at /.test(line))
		.join("\n");

/**
 * The server log of a failed call (`onError`): which procedure, the tRPC code,
 * the kind of error and where it was thrown. No message, input, header or
 * cookie, so the log never holds a secret or what a user typed.
 */
export const logTrpcError = ({
	error,
	path,
	type,
}: {
	error: TRPCError;
	path: string | undefined;
	type: string;
}) => {
	const origin = error.cause ?? error;
	const summary = `[trpc] ${type} ${path ?? "<no path>"} failed: ${error.code} (${origin.name})`;

	if (error.code !== "INTERNAL_SERVER_ERROR") {
		console.warn(summary);
		return;
	}

	console.error(`${summary}\n${framesOf(origin)}`);
};
