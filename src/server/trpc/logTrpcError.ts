import { TRPCError } from "@trpc/server";

import { publicMessageOf } from ".";
import { causeChain } from "./causeChain";

/**
 * A request can fail many calls at once (a batch URL names as many procedures
 * as it likes, real or not), so only its first failures are logged.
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

/** An error code such as `ECONNREFUSED` or `P2002`, never a sentence. */
const ERROR_CODE = /^[\w.-]{1,64}$/;

const eventsOf = new WeakMap<Request, number>();

/** How many failures of `req` this one makes; a server call has no request. */
const countEvent = (req: Request | undefined) => {
	if (!req) return 1;
	const count = (eventsOf.get(req) ?? 0) + 1;
	eventsOf.set(req, count);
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
 * the tRPC code, the kind of error and, for a 500, 502, 503 or 504, where it was thrown. No
 * message, input, header or cookie, so the log never holds a secret or what a
 * user typed.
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
	const count = countEvent(req);
	if (count > MAX_EVENTS_PER_REQUEST) return;

	const origin = error.cause ?? error;
	const event = {
		source: "trpc",
		type,
		path: path?.slice(0, MAX_PATH_LENGTH) ?? null,
		code: error.code,
		error: origin.name,
		// The last one of this request that is logged.
		...(count === MAX_EVENTS_PER_REQUEST && { truncated: true }),
	};

	if (!TRACED_CODES.includes(error.code)) {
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
