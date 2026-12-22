import { TRPCError } from "@trpc/server";

import { publicMessageOf } from ".";
import { causeChain } from "./causeChain";

/**
 * A request can fail many calls at once (a batch URL names as many procedures
 * as it likes, real or not), so only its first failures of each level are
 * logged. Warnings have a count of their own: they can't use up an error's.
 */
const MAX_EVENTS_PER_REQUEST = 10;

/** A path is what the URL says, so it is cut before it reaches the log. */
const MAX_PATH_LENGTH = 100;

/** The failures a developer has to find the bug of: the app's and a gateway's. */
const TRACED_CODES: TRPCError["code"][] = [
	"INTERNAL_SERVER_ERROR",
	"BAD_GATEWAY",
	"SERVICE_UNAVAILABLE",
	"GATEWAY_TIMEOUT",
];

/** An error code such as `ECONNREFUSED`, `P2002` or `23505`, never a token. */
const ERROR_CODE = /^[A-Z\d_]{1,64}$/;

/** The name of an error class; a thrown object can carry any text as its name. */
const ERROR_NAME = /^[A-Z][A-Za-z\d]{0,63}(Error|Exception)$|^Error$/;

type Level = "warn" | "error";

const eventsOf = {
	warn: new WeakMap<Request, number>(),
	error: new WeakMap<Request, number>(),
};

/** How many failures of `req` at `level` this one makes; a server call has no request. */
const countEvent = (level: Level, req: Request | undefined) => {
	if (!req) return 1;
	const count = (eventsOf[level].get(req) ?? 0) + 1;
	eventsOf[level].set(req, count);
	return count;
};

/**
 * The stack frames of an error, without its message: a message can quote the
 * input, a query with its values or a connection string.
 */
const framesOf = ({ stack, message }: Error) =>
	(stack ?? "")
		.replace(message, "")
		.split("\n")
		.filter((line) => /^\s+at /.test(line))
		.map((line) => line.trim());

/**
 * Where a failure was thrown and, when an external call is behind it, the
 * status it answered and the error's code, wherever they are in the chain.
 */
const traceOf = (error: TRPCError) => {
	const origin = error.cause ?? error;
	const chain = causeChain(error) as Array<
		Error & { code?: unknown; response?: { status?: unknown } }
	>;
	const stack = framesOf(origin);
	const thrownAt = framesOf(error);

	return {
		externalStatus: chain
			.map((link) => link.response?.status)
			.find((status) => typeof status === "number"),
		// The first link is the TRPCError, whose code is logged as `code`.
		errorCode: chain
			.slice(1)
			.map((link) => link.code)
			.find((code) => typeof code === "string" && ERROR_CODE.test(code)),
		stack,
		// Where the procedure turned the cause into a tRPC error.
		...(thrownAt.join() !== stack.join() && { thrownAt }),
	};
};

/**
 * The server log of a failed call (`onError`): one JSON object per event, so
 * nothing a caller sends can start a line of its own. It says which procedure,
 * the tRPC code, the kind of error and, for a 500, 502, 503 or 504, where it was
 * thrown. No message, input, header or cookie, so the log never holds a secret
 * or what a user typed.
 */
export const logTrpcError = ({
	error,
	path,
	type,
	req,
}: {
	error: TRPCError;
	path: string | undefined;
	type: string;
	req?: Request;
}) => {
	const level = TRACED_CODES.includes(error.code) ? "error" : "warn";
	const count = countEvent(level, req);
	if (count > MAX_EVENTS_PER_REQUEST) return;

	const origin = error.cause ?? error;
	const event = {
		source: "trpc",
		type,
		path: path?.slice(0, MAX_PATH_LENGTH) ?? null,
		code: error.code,
		error: ERROR_NAME.test(origin.name) ? origin.name : "Error",
		// The last one of this request that is logged at this level.
		...(count === MAX_EVENTS_PER_REQUEST && { truncated: true }),
	};

	if (level === "warn") {
		console.warn(JSON.stringify(event));
		return;
	}

	console.error(JSON.stringify({ ...event, ...traceOf(error) }));
};

/**
 * `onError` of a server call (`./getCaller.ts`). Next.js logs what a render
 * throws, causes and all, so an error that wraps another is replaced by one
 * with only the message a client would get: tRPC throws what `onError` throws.
 * An error caused by a signal of Next.js (`digest`), such as `notFound()`, is
 * kept as it is, so `unstable_rethrow` still finds the signal.
 */
export const reportCallerError = (failure: {
	error: TRPCError;
	path: string | undefined;
	type: string;
}) => {
	logTrpcError(failure);

	const { error } = failure;
	if (!error.cause || "digest" in error.cause) return;
	throw new TRPCError({ code: error.code, message: publicMessageOf(error) });
};
