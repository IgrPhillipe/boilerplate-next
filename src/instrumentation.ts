/**
 * Next.js runs `register()` once when a server starts, and never during
 * `next build`, which needs no environment. A production server with an invalid
 * one exits here instead of failing on its first request.
 */
export const register = async () => {
	// `process.exit` exists only on the Node.js runtime, so it is imported here.
	if (
		process.env.NEXT_RUNTIME === "nodejs" &&
		process.env.NODE_ENV === "production"
	) {
		const { refuseStartWithInvalidEnv } = await import("@/config/startup");
		refuseStartWithInvalidEnv();
	}
};
