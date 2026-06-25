import type { NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";

export const authConfig = {
	providers: [
		GitHub({
			clientId: process.env.AUTH_GITHUB_ID,
			clientSecret: process.env.AUTH_GITHUB_SECRET,
		}),
	],
	session: { strategy: "jwt" },
	callbacks: {
		session: ({ session, token }) => ({
			...session,
			user: { ...session.user, id: token.sub as string },
		}),
	},
} satisfies NextAuthConfig;
