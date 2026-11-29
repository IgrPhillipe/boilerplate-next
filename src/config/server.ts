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
		AUTH_SECRET: z
			.string({ error: "AUTH_SECRET is required" })
			.trim()
			.min(
				32,
				"AUTH_SECRET must be at least 32 characters (generate one with `npx auth secret`)",
			),
		// Read by Auth.js itself; validated here so a typo fails at startup.
		AUTH_URL: z.url({ error: "AUTH_URL must be a URL" }).optional(),
		AUTH_TRUST_HOST: z
			.enum(["true", "false"], {
				error: "AUTH_TRUST_HOST must be true or false",
			})
			.optional(),
		AUTH_GITHUB_ID: optional,
		AUTH_GITHUB_SECRET: optional,
		OPENAI_API_KEY: optional,
	})
	.superRefine((env, ctx) => {
		if (
			env.NODE_ENV === "production" &&
			PLACEHOLDER_SECRET.test(env.AUTH_SECRET)
		) {
			ctx.addIssue({
				code: "custom",
				path: ["AUTH_SECRET"],
				message:
					"AUTH_SECRET is a placeholder; generate a real one with `npx auth secret`",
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
	AUTH_SECRET: env.AUTH_SECRET,
	AUTH_GITHUB_ID: env.AUTH_GITHUB_ID,
	AUTH_GITHUB_SECRET: env.AUTH_GITHUB_SECRET,
	OPENAI_API_KEY: env.OPENAI_API_KEY,
} as const;
