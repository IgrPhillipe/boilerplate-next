import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
	typeof value === "string" && value.trim() === "" ? undefined : value;

const envSchema = z.object({
	VITE_API_URL: z.preprocess(
		emptyToUndefined,
		z.string().min(1, "must not be empty").default("/api"),
	),
	VITE_OPENAI_API_KEY: z.preprocess(
		emptyToUndefined,
		z.string().min(1).optional(),
	),
});

const parseEnv = (env: Record<string, unknown>) => {
	const result = envSchema.safeParse(env);

	if (!result.success) {
		const formatted = result.error.flatten().fieldErrors;
		const message = Object.entries(formatted)
			.map(([key, errors]) => `${key}: ${errors?.join(", ")}`)
			.join("\n");

		throw new Error(`Invalid environment variables:\n${message}`);
	}

	return result.data;
};

const env = parseEnv(import.meta.env);

export type Env = z.output<typeof envSchema>;

export const API_URL = env.VITE_API_URL;
export const OPENAI_API_KEY = env.VITE_OPENAI_API_KEY;
