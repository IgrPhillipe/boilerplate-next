import "dotenv/config";
import { defineConfig } from "prisma/config";

const { DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME } = process.env;

process.env.DATABASE_URL ??= `postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}?schema=public`;

export default defineConfig({
	schema: "src/server/db/schema.prisma",
	migrations: {
		path: "src/server/db/migrations",
	},
});
