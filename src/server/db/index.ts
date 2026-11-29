import { PrismaClient } from "@prisma/client";

import { ServerConfig } from "@/config";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

const db =
	globalForPrisma.prisma ??
	new PrismaClient({
		datasourceUrl: ServerConfig.DATABASE_URL,
		log:
			process.env.NODE_ENV === "development"
				? ["query", "error", "warn"]
				: ["error"],
	});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

export default db;
