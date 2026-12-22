/** Where a visitor goes after signing in when no page sent them to sign-in. */
export const DEFAULT_CALLBACK_URL = "/";

/** The request header in which the proxy tells `requireSession()` the page asked for. */
export const REQUESTED_PATH_HEADER = "x-requested-path";

/** Stands in for the app's origin: only a path of the app resolves to it. */
const APP_ORIGIN = "http://app.invalid";

/** `//` or `\` in the path, which can start another host, or a control character. */
const UNSAFE = /^[^?#]*(?:\/\/|\\)|\p{Cc}/u;

/** Signing in leads back to none of these: sign-in would loop, the API is no page. */
const NOT_A_CALLBACK = /^\/(?:sign-in|api)(?:[/?#]|$)/i;

/**
 * The page to go to after signing in: `value`, normalized, when it is a path of
 * this app, and `/` otherwise. Anyone can choose `value`, so call this where the
 * redirect happens, even when the link was built with it.
 */
export const safeCallbackUrl = (value: unknown): string => {
	if (typeof value !== "string" || !value.startsWith("/")) {
		return DEFAULT_CALLBACK_URL;
	}
	// Before the URL parser, which drops line breaks and reads "\" as "/".
	if (UNSAFE.test(value)) return DEFAULT_CALLBACK_URL;

	const url = URL.parse(value, APP_ORIGIN);
	if (url?.origin !== APP_ORIGIN) return DEFAULT_CALLBACK_URL;

	const path = `${url.pathname}${url.search}${url.hash}`;
	if (UNSAFE.test(path) || NOT_A_CALLBACK.test(path)) {
		return DEFAULT_CALLBACK_URL;
	}
	return path;
};

/** The sign-in page, with the way back to `requested` when signing in may lead there. */
export const signInPath = (requested?: unknown) => {
	const callbackUrl = safeCallbackUrl(requested);
	if (callbackUrl === DEFAULT_CALLBACK_URL) return "/sign-in";
	return `/sign-in?${new URLSearchParams({ callbackUrl })}`;
};
