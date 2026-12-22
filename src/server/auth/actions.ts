"use server";

import { headers } from "next/headers";

import { getAuth, isGitHubSignInOffered } from "@/server/auth";
import { buildAuthFlows } from "@/server/auth/flows";

// Built per call: the app's instance reads the environment, which a build lacks.
const buildFlows = () =>
	buildAuthFlows({
		auth: getAuth(),
		readHeaders: headers,
		githubSignIn: isGitHubSignInOffered(),
	});

// A "use server" file exports only async functions, so each action wraps its flow.

/** Starts the GitHub OAuth flow; GitHub sends the user back to `/`. */
export const signInWithGitHub = async () => buildFlows().signInWithGitHub();

/** Ends the session, clears its cookie and goes to sign-in. */
export const signOut = async () => buildFlows().signOut();
