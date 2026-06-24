import { z } from "zod";

const configSchema = z.object({
	NEXT_PUBLIC_API_URL: z.string().default("/api"),
	OPENAI_API_KEY: z.string().optional(),
	DATABASE_URL: z.string().optional(),
	AUTH_SECRET: z.string().optional(),
	AUTH_GITHUB_ID: z.string().optional(),
	AUTH_GITHUB_SECRET: z.string().optional(),
	FLAGS_SECRET: z.string().optional(),
});

const parsed = configSchema.safeParse(process.env);

if (!parsed.success) {
	console.error(
		"Invalid environment variables:",
		parsed.error.flatten().fieldErrors,
	);
	throw new Error("Invalid environment variables");
}

export const config = parsed.data;
