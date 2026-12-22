import { redirect } from "next/navigation";
import { cache } from "react";

import { REQUESTED_PATH_HEADER, signInPath } from "./callbackUrl";

/** The part of a Better Auth instance that reads a session from request headers. */
export type SessionReader<S> = {
	api: { getSession: (context: { headers: Headers }) => Promise<S | null> };
};

/**
 * The session helpers of Server Components, actions and data access, for an
 * auth instance and a way to read the current request's headers.
 */
export const buildSessionHelpers = <S>({
	auth,
	readHeaders,
}: {
	auth: SessionReader<S>;
	readHeaders: () => Promise<Headers>;
}) => {
	/** The current request's session, read from the database once per render; `null` when signed out. */
	const getSession = cache(async () =>
		auth.api.getSession({ headers: await readHeaders() }),
	);

	/**
	 * The current request's session, or a redirect to sign-in without one, which
	 * leads back to the page the proxy says was asked for.
	 * Every protected page, server action and data access calls it: a layout's
	 * check doesn't stop its pages from rendering.
	 */
	const requireSession = async () => {
		const session = await getSession();
		if (session) return session;

		const headers = await readHeaders();
		redirect(signInPath(headers.get(REQUESTED_PATH_HEADER)));
	};

	return { getSession, requireSession };
};
