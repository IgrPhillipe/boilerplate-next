import "server-only";
import { z } from "zod";

const optional = z
	.string()
	.trim()
	.transform((value) => value || undefined)
	.optional();

const serverEnvSchema = z.object({
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),
	DB_HOST: optional,
	DB_PORT: z.coerce.number().int().positive().optional(),
	DB_USER: optional,
	DB_PASSWORD: optional,
	DB_NAME: optional,
	AUTH_SECRET: optional,
	AUTH_GITHUB_ID: optional,
	AUTH_GITHUB_SECRET: optional,
	OPENAI_API_KEY: optional,
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export const parseServerEnv = (source: Record<string, unknown>): ServerEnv => {
	const result = serverEnvSchema.safeParse(source);

	if (!result.success) {
		throw new Error(
			`Invalid environment variables: ${z.prettifyError(result.error)}`,
		);
	}

	return result.data;
};

const env = parseServerEnv(process.env);

/** Server-only values. Importing this from a Client Component fails the build. */
export const ServerConfig = {
	NODE_ENV: env.NODE_ENV,
	DATABASE_URL: `postgresql://${env.DB_USER}:${env.DB_PASSWORD}@${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}?schema=public`,
	AUTH_SECRET: env.AUTH_SECRET,
	AUTH_GITHUB_ID: env.AUTH_GITHUB_ID,
	AUTH_GITHUB_SECRET: env.AUTH_GITHUB_SECRET,
	OPENAI_API_KEY: env.OPENAI_API_KEY,
} as const;
