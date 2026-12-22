import { readAppUrl } from "@/config";

const TRPC_PATH = "/api/trpc";

/**
 * Where the tRPC client sends its calls. The browser resolves the path against
 * the page; the server has no page, so it takes the app's public URL. That is
 * required at run time and absent in `next build`, where no query runs.
 */
export const trpcUrl = () => {
	if (typeof window !== "undefined") return TRPC_PATH;

	return new URL(TRPC_PATH, readAppUrl() ?? "http://localhost:3000").href;
};
