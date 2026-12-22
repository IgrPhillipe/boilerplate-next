import "dotenv/config";
import { defineConfig } from "prisma/config";

import { readDatabaseUrl } from "./src/config/database";

// `prisma generate` needs no database, so without the variables there is no
// datasource; commands that connect (`migrate`, `studio`) then ask for one.
const url = readDatabaseUrl(process.env);

export default defineConfig({
	schema: "src/server/db/schema.prisma",
	migrations: {
		path: "src/server/db/migrations",
	},
	// The shadow database is what `pnpm db:drift` applies the migrations to.
	// Prisma wipes it, so it is never one that holds data.
	datasource: url
		? {
				url,
				shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL || undefined,
			}
		: undefined,
});
