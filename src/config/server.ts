import "server-only";
import { z } from "zod";

/** Secrets copied from docs or examples, which must never run in production. */
const PLACEHOLDER_SECRET = /^(your[-_ ]|change[-_ ]?me|placeholder|secret$)/i;

const required = (name: string) =>
	z
		.string({ error: `${name} is required` })
		.trim()
		.min(1, `${name} is required`);

const optional = z
	.string()
	.trim()
	.transform((value) => value || undefined)
	.optional();

const serverEnvSchema = z
	.object({
		NODE_ENV: z
			.enum(["development", "production", "test"])
			.default("development"),
		DB_HOST: required("DB_HOST"),
		DB_PORT: z.coerce
			.number({ error: "DB_PORT must be a port number" })
			.int()
			.positive(),
		DB_USER: required("DB_USER"),
		DB_PASSWORD: required("DB_PASSWORD"),
		DB_NAME: required("DB_NAME"),
		BETTER_AUTH_SECRET: z
			.string({ error: "BETTER_AUTH_SECRET is required" })
			.trim()
			.min(
				32,
				"BETTER_AUTH_SECRET must be at least 32 characters (generate one with `openssl rand -base64 32`)",
			),
		BETTER_AUTH_URL: z.url({ error: "BETTER_AUTH_URL must be a URL" }),
		GITHUB_CLIENT_ID: optional,
		GITHUB_CLIENT_SECRET: optional,
		OPENAI_API_KEY: optional,
		// Read by the Flags SDK itself; listed so the schema covers every variable.
		FLAGS_SECRET: optional,
	})
	.superRefine((env, ctx) => {
		if (
			env.NODE_ENV === "production" &&
			PLACEHOLDER_SECRET.test(env.BETTER_AUTH_SECRET)
		) {
			ctx.addIssue({
				code: "custom",
				path: ["BETTER_AUTH_SECRET"],
				message:
					"BETTER_AUTH_SECRET is a placeholder; generate a real one with `openssl rand -base64 32`",
			});
		}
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
	DATABASE_URL: `postgresql://${encodeURIComponent(env.DB_USER)}:${encodeURIComponent(env.DB_PASSWORD)}@${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}?schema=public`,
	BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
	BETTER_AUTH_URL: env.BETTER_AUTH_URL,
	GITHUB_CLIENT_ID: env.GITHUB_CLIENT_ID,
	GITHUB_CLIENT_SECRET: env.GITHUB_CLIENT_SECRET,
	OPENAI_API_KEY: env.OPENAI_API_KEY,
} as const;
