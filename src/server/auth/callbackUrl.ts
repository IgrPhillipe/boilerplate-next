/** Where a visitor goes after signing in when no page sent them to sign-in. */
export const DEFAULT_CALLBACK_URL = "/";

/** The request header in which the proxy tells `requireSession()` the page asked for. */
export const REQUESTED_PATH_HEADER = "x-requested-path";

/** Stands in for the app's origin: only a path of the app resolves to it. */
const APP_ORIGIN = "http://app.invalid";

const MAX_LENGTH = 2000;

/** Signing in leads back to none of these: the auth pages would loop, the API is no page. */
const NOT_A_CALLBACK = /^\/(?:sign-in|sign-up|api)(?:\/|$)/i;

/** What a browser, a proxy or a router could read as the start of another host. */
const AMBIGUOUS_PATH = /\/\/|\\|\p{Cc}/u;

const CONTROL_CHARACTER = /\p{Cc}/u;

const isDecodable = (path: string) => {
	try {
		decodeURIComponent(path);
		return true;
	} catch {
		return false;
	}
};

/** The path with its ASCII characters decoded however many times they were encoded. */
const decodeFully = (path: string): string => {
	const decoded = path.replace(/%([0-7][\da-f])/gi, (_, hex: string) =>
		String.fromCharCode(Number.parseInt(hex, 16)),
	);
	return decoded === path ? path : decodeFully(decoded);
};

/**
 * The page to go to after signing in: `value`, normalized, when it is a path of
 * this app, and `/` otherwise. `value` comes from the URL, a form or a header, so
 * anyone can choose it: call this where the redirect happens, even when the link
 * was built with it.
 */
export const safeCallbackUrl = (value: unknown): string => {
	if (typeof value !== "string" || value.length > MAX_LENGTH) {
		return DEFAULT_CALLBACK_URL;
	}
	// The URL parser drops tabs and line breaks and reads "\" as "/", so they go first.
	const [writtenPath] = value.split(/[?#]/);
	if (
		!value.startsWith("/") ||
		CONTROL_CHARACTER.test(value) ||
		AMBIGUOUS_PATH.test(writtenPath)
	) {
		return DEFAULT_CALLBACK_URL;
	}

	const url = URL.parse(value, APP_ORIGIN);
	if (url?.origin !== APP_ORIGIN || !isDecodable(url.pathname)) {
		return DEFAULT_CALLBACK_URL;
	}

	// Checked again once resolved: "/.//evil.example" becomes "//evil.example".
	const path = decodeFully(url.pathname);
	if (AMBIGUOUS_PATH.test(path) || NOT_A_CALLBACK.test(path)) {
		return DEFAULT_CALLBACK_URL;
	}

	return `${url.pathname}${url.search}${url.hash}`;
};

/** The sign-in page, with the way back to `requested` when signing in may lead there. */
export const signInPath = (requested?: unknown) => {
	const callbackUrl = safeCallbackUrl(requested);
	if (callbackUrl === DEFAULT_CALLBACK_URL) return "/sign-in";
	return `/sign-in?${new URLSearchParams({ callbackUrl })}`;
};
