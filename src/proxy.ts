import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

import { REQUESTED_PATH_HEADER, signInPath } from "@/server/auth/callbackUrl";

/**
 * Sends visitors without a session cookie from a protected page to sign-in,
 * which brings them back to it. It only checks that the cookie exists, without
 * a database read; the protected layout and `protectedProcedure` check the
 * session itself. `requireSession()` can't read the URL, so the proxy hands it
 * the page asked for in a header, over any value the request came with.
 */
export const proxy = (request: NextRequest) => {
	const requestedPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;

	if (!getSessionCookie(request)) {
		return NextResponse.redirect(
			new URL(signInPath(requestedPath), request.url),
		);
	}

	const headers = new Headers(request.headers);
	headers.set(REQUESTED_PATH_HEADER, requestedPath);
	return NextResponse.next({ request: { headers } });
};

/**
 * The protected routes, each with everything below it: the only list of them,
 * since Next.js reads the matcher as a literal. `/dashboard/:path*` matches
 * `/dashboard` and `/dashboard/x`, not `/dashboardx`.
 */
export const config = {
	matcher: ["/dashboard/:path*"],
};
