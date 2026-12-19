import type { BetterAuthOptions, DBAdapterInstance } from "better-auth";

const ONE_DAY_IN_SECONDS = 24 * 60 * 60;

/** How long a session lasts without use, and how often use pushes its end further. */
export const SESSION_LIFETIME = {
	expiresIn: 7 * ONE_DAY_IN_SECONDS,
	updateAge: ONE_DAY_IN_SECONDS,
};

type GitHubApp = { clientId?: string; clientSecret?: string };

type AuthOptionsInput = {
	/** A Better Auth adapter: Prisma in the app, memory or Prisma in tests. */
	database: DBAdapterInstance;
	secret: string;
	baseURL: string;
	github: GitHubApp;
};

/** GitHub sign-in is offered only with both keys of an OAuth app. */
export const isGitHubConfigured = ({ clientId, clientSecret }: GitHubApp) =>
	Boolean(clientId && clientSecret);

/**
 * The auth rules the app and its tests share: sessions, cookies and providers.
 * It imports nothing server-only, so the test fixtures build the same instance
 * on their own database; `./index.ts` wires it to the app's.
 */
export const buildAuthOptions = ({
	database,
	secret,
	baseURL,
	github,
}: AuthOptionsInput) =>
	({
		database,
		secret,
		baseURL,
		session: SESSION_LIFETIME,
		socialProviders: {
			github: {
				clientId: github.clientId ?? "",
				clientSecret: github.clientSecret ?? "",
				// Without an OAuth app, GitHub sign-in is refused instead of
				// sending the visitor to GitHub with an empty client id.
				enabled: isGitHubConfigured(github),
			},
		},
	}) satisfies BetterAuthOptions;
