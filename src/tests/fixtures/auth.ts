import { PrismaPg } from "@prisma/adapter-pg";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { testUtils } from "better-auth/plugins";

import { buildAuthOptions } from "@/server/auth/config";
import { PrismaClient } from "@/server/db/generated/client";
import { APP_URL, databaseUrl, E2E_DB_NAME } from "@/tests/fixtures/e2e";
import { SERVER_ENV } from "@/tests/fixtures/env";

/**
 * Saves a made-up user in the journeys' database and opens a real session for
 * them, with the app's auth options and Better Auth's own test helpers.
 */
export const signIn = async () => {
	const db = new PrismaClient({
		adapter: new PrismaPg({ connectionString: databaseUrl(E2E_DB_NAME) }),
	});
	const auth = betterAuth({
		...buildAuthOptions({
			database: prismaAdapter(db, { provider: "postgresql" }),
			secret: SERVER_ENV.BETTER_AUTH_SECRET,
			baseURL: APP_URL,
			github: {},
		}),
		plugins: [testUtils()],
	});
	const { test } = await auth.$context;

	const { id } = await test.saveUser(test.createUser());
	const session = await test.login({ userId: id });
	await db.$disconnect();
	return session;
};
