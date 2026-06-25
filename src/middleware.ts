import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import NextAuth from "next-auth";

import { authConfig } from "@/server/auth/config";

const { auth } = NextAuth(authConfig);

const protectedRoutes = ["/dashboard"];

export default auth((req: NextRequest & { auth: unknown }) => {
	const isProtected = protectedRoutes.some((route) =>
		req.nextUrl.pathname.startsWith(route),
	);
	if (isProtected && !req.auth) {
		return NextResponse.redirect(new URL("/sign-in", req.url));
	}
	return NextResponse.next();
});

export const config = {
	matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
