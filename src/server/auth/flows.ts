import { redirect } from "next/navigation";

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
	/** Starts the GitHub OAuth flow; GitHub sends the user back to `/`. */
	signInWithGitHub: async () => {
		// The pages hide the button then; a stale form lands back on sign-in, not on a 500.
		if (!githubSignIn) redirect("/sign-in");

		const { url } = await auth.api.signInSocial({
			body: { provider: "github", callbackURL: "/" },
			headers: await readHeaders(),
		});

		redirect(url ?? "/sign-in");
	},

	/** Ends the session in the database, clears its cookie and goes to sign-in. */
	signOut: async () => {
		await auth.api.signOut({ headers: await readHeaders() });

		redirect("/sign-in");
	},
});
