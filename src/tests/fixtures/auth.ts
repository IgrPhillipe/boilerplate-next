import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { testUtils } from "better-auth/plugins";

import { buildAuthOptions } from "@/server/auth/config";
import { SERVER_ENV } from "@/tests/fixtures/env";

type AuthOptionsInput = Parameters<typeof buildAuthOptions>[0];

/**
 * The app's Better Auth rules with Better Auth's test helpers (`testUtils`).
 * It runs on an empty in-memory database, signs with the test secret and has
 * no GitHub app, unless the overrides say otherwise.
 */
export const buildTestAuth = (overrides: Partial<AuthOptionsInput> = {}) =>
	betterAuth({
		...buildAuthOptions({
			database: memoryAdapter({
				user: [],
				session: [],
				account: [],
				verification: [],
			}),
			secret: SERVER_ENV.BETTER_AUTH_SECRET,
			baseURL: SERVER_ENV.BETTER_AUTH_URL,
			github: {},
			...overrides,
		}),
		plugins: [testUtils()],
	});

export type TestAuth = ReturnType<typeof buildTestAuth>;

/**
 * Saves a made-up user and opens a real session for them through Better Auth.
 * Returns the user, the session, a `Cookie` header and the browser cookies.
 */
export const signIn = async (
	auth: TestAuth,
	user: { name?: string; email?: string } = {},
) => {
	const { test } = await auth.$context;
	const saved = await test.saveUser(test.createUser(user));

	return test.login({ userId: saved.id });
};
