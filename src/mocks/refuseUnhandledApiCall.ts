import { HttpResponse } from "msw";
import type { SetupWorker } from "msw/browser";
import { HttpNetworkFrame } from "msw/experimental";

import { AppConfig } from "@/config";

type OnUnhandledFrame = Extract<
	NonNullable<Parameters<SetupWorker["start"]>[0]>["onUnhandledFrame"],
	(...args: never[]) => unknown
>;

/** The app's own routes under `/api`, which the real server answers. */
const OWN_ROUTE = /^\/api\/(?:auth|trpc)\//;

/**
 * Whether a request is a call that only a mock may answer: under `API_URL`, or
 * under the app's `/api`, and none of the app's own routes. With the API at the
 * root of the app's origin nothing tells its calls from the app's files, so only
 * `/api` counts.
 */
const isMockedCall = (url: string) => {
	const { origin, pathname } = new URL(url);
	const appOrigin = window.location.origin;
	if (origin === appOrigin) {
		if (OWN_ROUTE.test(pathname)) return false;
		if (`${pathname}/`.startsWith("/api/")) return true;
	}
	const base = new URL(
		`${AppConfig.API_URL.replace(/\/+$/, "")}/`,
		window.location.href,
	).href;
	return base !== `${appOrigin}/` && `${origin}${pathname}/`.startsWith(base);
};

/**
 * A call to the API with no handler is logged and answered 501, so it never
 * reaches a real API. Anything else, such as the app's own routes, Next's assets
 * and its HMR socket, goes on to the server.
 */
export const refuseUnhandledApiCall: OnUnhandledFrame = ({
	frame,
	defaults,
}) => {
	if (!(frame instanceof HttpNetworkFrame)) return;
	const { method, url } = frame.data.request;
	if (!isMockedCall(url)) return;
	defaults.error();
	const message = `No mock handler for ${method} ${url}`;
	// MSW lets the request through once this callback returns, even after
	// `frame.errorWith()`, and in Safari that wins the race.
	// eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- MSW answers with a rejected response
	return Promise.reject(
		HttpResponse.json({ statusCode: 501, message }, { status: 501 }),
	);
};
