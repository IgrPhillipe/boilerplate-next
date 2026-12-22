import { TRPCError } from "@trpc/server";

import { publicMessageOf } from ".";

type Failure = { error: TRPCError; path: string | undefined; type: string };

/**
 * The server log of a failed call (`onError`): one JSON object with the
 * procedure, the code and where it was thrown. No message, input, header or
 * cookie: they can hold a secret or what a user typed.
 */
export const logTrpcError = ({ error, path, type }: Failure) => {
	const { stack = "", message } = error.cause ?? error;
	const event = JSON.stringify({
		source: "trpc",
		type,
		path,
		code: error.code,
		stack: stack
			.replace(message, "")
			.split("\n")
			.filter((line) => /^\s+at /.test(line))
			.map((line) => line.trim()),
	});

	if (error.code === "INTERNAL_SERVER_ERROR") console.error(event);
	else console.warn(event);
};

/**
 * `onError` of a server call (`./getCaller.ts`). Next.js logs what a render
 * throws, causes and all, so an error with a cause is replaced by one with only
 * its public message: tRPC throws what `onError` throws. A signal of Next.js
 * (`digest`), such as `notFound()`, is kept, so Next.js still finds it.
 */
export const reportCallerError = (failure: Failure) => {
	logTrpcError(failure);

	const { error } = failure;
	if (!error.cause || "digest" in error.cause) return;
	throw new TRPCError({ code: error.code, message: publicMessageOf(error) });
};
