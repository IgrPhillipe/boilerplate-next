import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
	schema: "src/server/db/schema.prisma",
	datasource: {
		url: `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
	},
});
