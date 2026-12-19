import { PrismaPg } from "@prisma/adapter-pg";
import { inject } from "vitest";

import { PrismaClient } from "@/server/db/generated/client";

// The level list the app's own client is typed with, so the two are interchangeable.
const LOG: ("query" | "warn" | "error")[] = ["error"];

/** A client for the test database that `src/tests/global-setup.ts` made for this run. */
export const buildDb = () =>
	new PrismaClient({
		adapter: new PrismaPg({ connectionString: inject("testDatabaseUrl") }),
		log: LOG,
	});

/** Empties every table, so a test file never sees what another one saved. */
export const clearDb = async () => {
	const db = buildDb();
	try {
		const tables = await db.$queryRaw<{ tablename: string }[]>`
			SELECT tablename FROM pg_tables
			WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
		if (tables.length === 0) return;
		const names = tables.map(({ tablename }) => `"${tablename}"`).join(", ");
		await db.$executeRawUnsafe(`TRUNCATE ${names} RESTART IDENTITY CASCADE`);
	} finally {
		await db.$disconnect();
	}
};
