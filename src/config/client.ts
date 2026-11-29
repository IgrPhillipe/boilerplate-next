import { z } from "zod";

const clientEnvSchema = z.object({
	NEXT_PUBLIC_API_URL: z
		.string({ error: "NEXT_PUBLIC_API_URL must be a string" })
		.trim()
		.default("")
		.transform((value) => value || "/api"),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;

export const parseClientEnv = (source: Record<string, unknown>): ClientEnv => {
	const result = clientEnvSchema.safeParse(source);

	if (!result.success) {
		throw new Error(
			`Invalid environment variables: ${z.prettifyError(result.error)}`,
		);
	}

	return result.data;
};

// Next.js inlines NEXT_PUBLIC_* only when each one is read by its full name,
// so list them one by one instead of passing `process.env`.
const env = parseClientEnv({
	NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

/** Values that are safe to ship to the browser. */
export const AppConfig = {
	API_URL: env.NEXT_PUBLIC_API_URL,
};
