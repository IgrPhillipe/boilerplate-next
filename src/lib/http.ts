import ky from "ky";

import { AppConfig } from "@/config";

/**
 * The client for external APIs; the app's own API is tRPC (`./trpc.ts`). Each
 * API takes its own prefix with `http.extend({ prefix })`.
 */
export const http = ky.create({
	prefix: AppConfig.API_URL,
	timeout: 30_000,
	// The whole call, with its retries and the wait a `Retry-After` asks for.
	totalTimeout: 30_000,
	retry: 2,
});
