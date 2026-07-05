import "dotenv/config";
import { defineConfig } from "prisma/config";

import { ServerConfig } from "@/config/config";

export default defineConfig({
  schema: "schema.prisma",
  migrations: {
    path: "migrations",
  },
  datasource: {
    url: ServerConfig.DATABASE_URL,
  },
});
