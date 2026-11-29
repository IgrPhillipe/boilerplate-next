import { PrismaPg } from "@prisma/adapter-pg";
import "server-only";

import { ServerConfig } from "@/config/server";

import { PrismaClient } from "./generated/client";

const createPrismaClient = () =>
	new PrismaClient({
		adapter: new PrismaPg({ connectionString: ServerConfig.DATABASE_URL }),
		log:
			ServerConfig.NODE_ENV === "development"
				? ["query", "error", "warn"]
				: ["error"],
	});

const globalForPrisma = globalThis as unknown as {
	prisma?: ReturnType<typeof createPrismaClient>;
};

const db = globalForPrisma.prisma ?? createPrismaClient();

if (ServerConfig.NODE_ENV !== "production") globalForPrisma.prisma = db;

export default db;
