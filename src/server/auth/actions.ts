"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getAuth, isGitHubSignInOffered } from "@/server/auth";
import { safeCallbackUrl, signInPath } from "@/server/auth/callbackUrl";

/**
 * Starts the GitHub OAuth flow, back to the form's `callbackUrl` when it is safe.
 * The check happens here because Better Auth skips its own (`trustedOrigins`)
 * when `auth.api` is called without a request.
 */
export const signInWithGitHub = async (formData: FormData) => {
	const callbackUrl = safeCallbackUrl(formData.get("callbackUrl"));
	// The page hides the button then; a stale form lands back on sign-in, not on a 500.
	if (!isGitHubSignInOffered()) redirect(signInPath(callbackUrl));

	const { url } = await getAuth().api.signInSocial({
		body: { provider: "github", callbackURL: callbackUrl },
		headers: await headers(),
	});

	redirect(url ?? signInPath(callbackUrl));
};

/** Ends the session, clears its cookie and goes to sign-in. */
export const signOut = async () => {
	await getAuth().api.signOut({ headers: await headers() });

	redirect("/sign-in");
};
