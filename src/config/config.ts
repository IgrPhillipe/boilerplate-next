import { optionalNumberFieldSchema, textFieldSchema } from "@/features/shared";
import { optionalTextFieldSchema } from "@/features/shared";
import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_API_URL: textFieldSchema,
  OPENAI_API_KEY: optionalTextFieldSchema,
  DB_HOST: optionalTextFieldSchema,
  DB_PORT: optionalNumberFieldSchema,
  DB_USER: optionalTextFieldSchema,
  DB_PASSWORD: optionalTextFieldSchema,
  DB_NAME: optionalTextFieldSchema,
  AUTH_SECRET: optionalTextFieldSchema,
  AUTH_GITHUB_ID: optionalTextFieldSchema,
  AUTH_GITHUB_SECRET: optionalTextFieldSchema,
  FLAGS_SECRET: optionalTextFieldSchema,
});

const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;

export const AppConfig = {
  API_URL: env.NEXT_PUBLIC_API_URL,
  OPENAI_API_KEY: env.OPENAI_API_KEY,
};

/** @internal Server-only — import only from `src/server/` */
export const ServerConfig = {
  DATABASE_URL: `postgresql://${env.DB_USER}:${env.DB_PASSWORD}@${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}?schema=public`,
  AUTH_SECRET: env.AUTH_SECRET,
  AUTH_GITHUB_ID: env.AUTH_GITHUB_ID,
  AUTH_GITHUB_SECRET: env.AUTH_GITHUB_SECRET,
  FLAGS_SECRET: env.FLAGS_SECRET,
} as const;
