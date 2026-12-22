/**
 * The one place the database URL is built, for the app (`./server.ts`),
 * `prisma.config.ts` and the test databases. It imports nothing: the Prisma CLI
 * can't load `server-only`.
 */
type DatabaseEnv = {
	DB_USER: string;
	DB_PASSWORD: string;
	DB_HOST: string;
	DB_PORT: string | number;
	DB_NAME: string;
};

/** User, password and database name are encoded. */
export const buildDatabaseUrl = ({
	DB_USER,
	DB_PASSWORD,
	DB_HOST,
	DB_PORT,
	DB_NAME,
}: DatabaseEnv) =>
	`postgresql://${encodeURIComponent(DB_USER)}:${encodeURIComponent(DB_PASSWORD)}@${DB_HOST}:${DB_PORT}/${encodeURIComponent(DB_NAME)}?schema=public`;

/**
 * The URL from raw environment variables, or `undefined` when any of the five is
 * unset or blank, as when `prisma generate` runs during an install or in CI.
 */
export const readDatabaseUrl = (source: Record<string, string | undefined>) => {
	const read = (name: keyof DatabaseEnv) => source[name]?.trim() ?? "";
	const env = {
		DB_USER: read("DB_USER"),
		DB_PASSWORD: read("DB_PASSWORD"),
		DB_HOST: read("DB_HOST"),
		DB_PORT: read("DB_PORT"),
		DB_NAME: read("DB_NAME"),
	};

	return Object.values(env).every(Boolean) ? buildDatabaseUrl(env) : undefined;
};
