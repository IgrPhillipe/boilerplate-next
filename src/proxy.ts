import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

export const PROTECTED_ROUTES = ["/dashboard"];

/**
 * Sends visitors without a session cookie from a protected page to sign-in.
 * It only checks that the cookie exists, without a database read; the
 * protected layout and `protectedProcedure` check the session itself.
 */
export const proxy = (request: NextRequest) => {
	const isProtected = PROTECTED_ROUTES.some((route) =>
		request.nextUrl.pathname.startsWith(route),
	);

	if (isProtected && !getSessionCookie(request)) {
		return NextResponse.redirect(new URL("/sign-in", request.url));
	}

	return NextResponse.next();
};

export const config = {
	matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
