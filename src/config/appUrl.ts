import { z } from "zod";

/** The rule of `BETTER_AUTH_URL`, the app's public URL. */
export const appUrlSchema = z.url({
	protocol: /^https?$/,
	error: "BETTER_AUTH_URL must be an http or https URL",
});

/**
 * The app's public URL, for code in the browser's import graph, which can't
 * import `./server.ts`. It is `undefined` in the browser, since Next.js inlines
 * no value without `NEXT_PUBLIC_` into the bundle, and in `next build`.
 */
export const readAppUrl = () => {
	const value = process.env.BETTER_AUTH_URL?.trim();
	if (!value) return undefined;

	const result = appUrlSchema.safeParse(value);
	if (!result.success) {
		throw new Error(
			`Invalid environment variables: ${z.prettifyError(result.error)}`,
		);
	}
	return result.data;
};
