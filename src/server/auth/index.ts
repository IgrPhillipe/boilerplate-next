import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getServerConfig } from "@/config/server";
import { getDb } from "@/server/db";

import { REQUESTED_PATH_HEADER, signInPath } from "./callbackUrl";
import { buildAuthOptions, isGitHubConfigured } from "./config";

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

/** The current request's session, read from the database once per render; `null` when signed out. */
export const getSession = cache(async () => {
	// Before `getAuth()`: it makes the page dynamic, so a build never needs the environment.
	const requestHeaders = await headers();
	return getAuth().api.getSession({ headers: requestHeaders });
});

/**
 * The current request's session, or a redirect to sign-in without one, which
 * leads back to the page the proxy says was asked for.
 * Every protected page, server action and data access calls it: a layout's
 * check doesn't stop its pages from rendering.
 */
export const requireSession = async () => {
	const session = await getSession();
	if (session) return session;

	redirect(signInPath((await headers()).get(REQUESTED_PATH_HEADER)));
};
