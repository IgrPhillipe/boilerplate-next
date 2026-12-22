import { PrismaPg } from "@prisma/adapter-pg";
import "server-only";

import { getServerConfig } from "@/config/server";

import { PrismaClient } from "./generated/client";

const createPrismaClient = () => {
	const { DATABASE_URL, NODE_ENV } = getServerConfig();

	return new PrismaClient({
		adapter: new PrismaPg({ connectionString: DATABASE_URL }),
		log: NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
	});
};

// On `globalThis`, so a reload in development reuses the client.
const globalForPrisma = globalThis as unknown as {
	prisma?: ReturnType<typeof createPrismaClient>;
};

/** The app's database client, created on the first call. */
export const getDb = () => {
	globalForPrisma.prisma ??= createPrismaClient();
	return globalForPrisma.prisma;
};
