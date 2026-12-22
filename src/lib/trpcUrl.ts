const TRPC_PATH = "/api/trpc";

/**
 * Where the tRPC client sends its calls. The browser resolves the path against
 * the page; the server has no page, so it takes the app's public URL (required
 * at run time, absent in `next build`, where no query runs).
 */
export const trpcUrl = () => {
	if (typeof window !== "undefined") return TRPC_PATH;

	const origin =
		process.env.BETTER_AUTH_URL ||
		`http://localhost:${process.env.PORT || 3000}`;
	return new URL(TRPC_PATH, origin).href;
};
