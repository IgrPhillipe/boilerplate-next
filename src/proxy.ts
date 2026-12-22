import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Sends visitors without a session cookie from a protected page to sign-in.
 * It only checks that the cookie exists, without a database read; the
 * protected layout and `protectedProcedure` check the session itself.
 */
export const proxy = (request: NextRequest) => {
	if (!getSessionCookie(request)) {
		return NextResponse.redirect(new URL("/sign-in", request.url));
	}

	return NextResponse.next();
};

/**
 * The protected routes, each with everything below it: the only list of them,
 * since Next.js reads the matcher as a literal. `/dashboard/:path*` matches
 * `/dashboard` and `/dashboard/x`, not `/dashboardx`.
 */
export const config = {
	matcher: ["/dashboard/:path*"],
};
