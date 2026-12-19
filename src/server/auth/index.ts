import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";

import { ServerConfig } from "@/config/server";
import db from "@/server/db";

import { buildAuthOptions, isGitHubConfigured } from "./config";
import { buildSessionHelpers } from "./session";

const github = {
	clientId: ServerConfig.GITHUB_CLIENT_ID,
	clientSecret: ServerConfig.GITHUB_CLIENT_SECRET,
};

export const auth = betterAuth({
	...buildAuthOptions({
		database: prismaAdapter(db, { provider: "postgresql" }),
		secret: ServerConfig.BETTER_AUTH_SECRET,
		baseURL: ServerConfig.BETTER_AUTH_URL,
		github,
	}),
	// Lets server actions set and clear the session cookie; it must stay last.
	plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;

/** Whether the sign-in pages offer GitHub. */
export const GITHUB_SIGN_IN = isGitHubConfigured(github);

export const { getSession, requireSession } = buildSessionHelpers<Session>({
	auth,
	readHeaders: headers,
});
