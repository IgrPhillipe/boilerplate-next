import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";

import { getServerConfig } from "@/config/server";
import { getDb } from "@/server/db";

import { buildAuthOptions, isGitHubConfigured } from "./config";
import { buildSessionHelpers } from "./session";

const readGitHubApp = () => {
	const config = getServerConfig();

	return {
		clientId: config.GITHUB_CLIENT_ID,
		clientSecret: config.GITHUB_CLIENT_SECRET,
	};
};

const createAuth = () => {
	const { BETTER_AUTH_SECRET, BETTER_AUTH_URL } = getServerConfig();

	return betterAuth({
		...buildAuthOptions({
			database: prismaAdapter(getDb(), { provider: "postgresql" }),
			secret: BETTER_AUTH_SECRET,
			baseURL: BETTER_AUTH_URL,
			github: readGitHubApp(),
		}),
		// Lets server actions set and clear the session cookie; it must stay last.
		plugins: [nextCookies()],
	});
};

let instance: ReturnType<typeof createAuth> | undefined;

/** The app's Better Auth instance, created on the first call. */
export const getAuth = () => {
	instance ??= createAuth();
	return instance;
};

export type Session = ReturnType<typeof createAuth>["$Infer"]["Session"];

/** Whether the sign-in pages offer GitHub. */
export const isGitHubSignInOffered = () => isGitHubConfigured(readGitHubApp());

export const { getSession, requireSession } = buildSessionHelpers<Session>({
	auth: { api: { getSession: (context) => getAuth().api.getSession(context) } },
	readHeaders: headers,
});
