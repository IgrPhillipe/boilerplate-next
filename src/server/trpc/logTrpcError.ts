import type { TRPCError } from "@trpc/server";

/**
 * A request can fail many calls at once (a batch URL names as many procedures
 * as it likes, real or not), so only its first failures are logged.
 */
const MAX_EVENTS_PER_REQUEST = 10;

/** A path is what the URL says, so it is cut before it reaches the log. */
const MAX_PATH_LENGTH = 100;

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
 * The server log of a failed call (`onError`): one JSON object per event, so
 * nothing a caller sends can start a line of its own. It says which procedure,
 * the tRPC code, the kind of error and, for a 500, where it was thrown. No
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

	if (error.code !== "INTERNAL_SERVER_ERROR") {
		console.warn(JSON.stringify(event));
		return;
	}

	console.error(JSON.stringify({ ...event, stack: framesOf(origin) }));
};
