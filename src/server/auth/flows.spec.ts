import { describe, expect, test } from "vitest";

import { signInWithGitHub } from "@/server/auth/actions";
import { buildAuthFlows } from "@/server/auth/flows";
import { buildTestAuth, signIn, type TestAuth } from "@/tests/fixtures/auth";

const GITHUB_APP = {
	clientId: "fake-github-client-id",
	clientSecret: "fake-github-client-secret",
};

const flowsFor = (auth: TestAuth, headers = new Headers()) =>
	buildAuthFlows({
		auth,
		readHeaders: () => Promise.resolve(headers),
		githubSignIn: true,
	});

/** Where a flow sends the browser: the URL in the redirect it throws. */
const redirectOf = (flow: Promise<unknown>) =>
	flow.then(
		() => null,
		(error: { digest: string }) => error.digest.split(";")[2],
	);

describe("signInWithGitHub", () => {
	test("the visitor is sent back to sign-in when GitHub is not configured", async () => {
		const flows = buildAuthFlows({
			auth: buildTestAuth(),
			readHeaders: () => Promise.resolve(new Headers()),
			githubSignIn: false,
		});

		const target = await redirectOf(flows.signInWithGitHub());

		expect(target).toBe("/sign-in");
	});

	test("the app's action sends the visitor back to sign-in when its environment has no GitHub app", async () => {
		const signingIn = signInWithGitHub();

		const target = await redirectOf(signingIn);

		expect(target).toBe("/sign-in");
	});

	test("the visitor is sent to GitHub's authorize page when GitHub is configured", async () => {
		const flows = flowsFor(buildTestAuth({ github: GITHUB_APP }));

		const target = await redirectOf(flows.signInWithGitHub());

		const authorize = new URL(target ?? "");
		expect(authorize.origin + authorize.pathname).toBe(
			"https://github.com/login/oauth/authorize",
		);
		expect(authorize.searchParams.get("client_id")).toBe(GITHUB_APP.clientId);
	});
	test("the visitor is sent back to sign-in when Better Auth returns no authorize URL", async () => {
		const auth = {
			api: {
				signInSocial: () => Promise.resolve({}),
				signOut: () => Promise.resolve(null),
			},
		};
		const flows = buildAuthFlows({
			auth,
			readHeaders: () => Promise.resolve(new Headers()),
			githubSignIn: true,
		});

		const target = await redirectOf(flows.signInWithGitHub());

		expect(target).toBe("/sign-in");
	});
});

describe("signOut", () => {
	test("the session ends and the user is sent to sign-in", async () => {
		const auth = buildTestAuth();
		const { headers } = await signIn(auth);
		const flows = flowsFor(auth, headers);

		const target = await redirectOf(flows.signOut());

		expect(target).toBe("/sign-in");
		expect(await auth.api.getSession({ headers })).toBeNull();
	});
});
