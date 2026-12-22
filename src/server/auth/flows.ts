import { redirect } from "next/navigation";

import { safeCallbackUrl, signInPath } from "./callbackUrl";

/** The part of a Better Auth instance the sign-in and sign-out flows use. */
export type AuthFlowsApi = {
	api: {
		signInSocial: (context: {
			body: { provider: "github"; callbackURL: string };
			headers: Headers;
		}) => Promise<{ url?: string }>;
		signOut: (context: { headers: Headers }) => Promise<unknown>;
	};
};

/**
 * The sign-in and sign-out flows behind the server actions in `./actions.ts`,
 * for an auth instance, a way to read the request's headers and whether
 * GitHub is configured. Each one ends in a redirect.
 */
export const buildAuthFlows = ({
	auth,
	readHeaders,
	githubSignIn,
}: {
	auth: AuthFlowsApi;
	readHeaders: () => Promise<Headers>;
	githubSignIn: boolean;
}) => ({
	/**
	 * Starts the GitHub OAuth flow, which ends on `callbackUrl` when it is a page
	 * of this app and on `/` otherwise. The check happens here because Better Auth
	 * skips its own (`trustedOrigins`) when `auth.api` is called without a request.
	 */
	signInWithGitHub: async (callbackUrl?: unknown) => {
		// The pages hide the button then; a stale form lands back on sign-in, not on a 500.
		if (!githubSignIn) redirect(signInPath(callbackUrl));

		const { url } = await auth.api.signInSocial({
			body: { provider: "github", callbackURL: safeCallbackUrl(callbackUrl) },
			headers: await readHeaders(),
		});

		redirect(url ?? signInPath(callbackUrl));
	},

	/** Ends the session in the database, clears its cookie and goes to sign-in. */
	signOut: async () => {
		await auth.api.signOut({ headers: await readHeaders() });

		redirect("/sign-in");
	},
});
