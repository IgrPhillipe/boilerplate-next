"use server";

import { headers } from "next/headers";

import { auth, GITHUB_SIGN_IN } from "@/server/auth";
import { buildAuthFlows } from "@/server/auth/flows";

const flows = buildAuthFlows({
	auth,
	readHeaders: headers,
	githubSignIn: GITHUB_SIGN_IN,
});

// A "use server" file exports only async functions, so each action wraps its flow.

/** Starts the GitHub OAuth flow; GitHub sends the user back to `/`. */
export const signInWithGitHub = async () => flows.signInWithGitHub();

/** Ends the session, clears its cookie and goes to sign-in. */
export const signOut = async () => flows.signOut();
