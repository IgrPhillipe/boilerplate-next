// Client-safe exports only. Server code imports `@/config/server`.
export { readAppUrl } from "./appUrl";
export { AppConfig, type ClientEnv, parseClientEnv } from "./client";
