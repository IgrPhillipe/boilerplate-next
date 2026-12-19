/** A made-up server environment that passes validation. None of these values is real. */
export const SERVER_ENV = {
	DB_HOST: "localhost",
	DB_PORT: "5432",
	DB_USER: "test-user",
	DB_PASSWORD: "test-password",
	DB_NAME: "test-db",
	BETTER_AUTH_SECRET: "fake-better-auth-secret-for-tests-0123456789",
	BETTER_AUTH_URL: "http://app.test",
} as const;

export const buildServerEnv = (overrides: Record<string, string> = {}) => ({
	NODE_ENV: "production",
	...SERVER_ENV,
	...overrides,
});
