import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z.preprocess(
    emptyToUndefined,
    z.string().min(1, "must not be empty").default("/api"),
  ),
  OPENAI_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  DB_HOST: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  DB_PORT: z.preprocess(emptyToUndefined, z.coerce.number().optional()),
  DB_USER: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  DB_PASSWORD: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  DB_NAME: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  AUTH_SECRET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  AUTH_GITHUB_ID: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  AUTH_GITHUB_SECRET: z.preprocess(
    emptyToUndefined,
    z.string().min(1).optional(),
  ),
  FLAGS_SECRET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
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

const env = parseEnv(process.env);

export type Env = z.output<typeof envSchema>;

export const API_URL = env.NEXT_PUBLIC_API_URL;
export const OPENAI_API_KEY = env.OPENAI_API_KEY;

/** @internal Server-only — import only from `src/server/` */
export const serverEnv = {
  DATABASE_URL: `postgresql://${env.DB_USER}:${env.DB_PASSWORD}@${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}?schema=public`,
  AUTH_SECRET: env.AUTH_SECRET,
  AUTH_GITHUB_ID: env.AUTH_GITHUB_ID,
  AUTH_GITHUB_SECRET: env.AUTH_GITHUB_SECRET,
  FLAGS_SECRET: env.FLAGS_SECRET,
} as const;
