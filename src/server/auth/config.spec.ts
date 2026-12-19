import { memoryAdapter } from "better-auth/adapters/memory";
import { describe, expect, test, vi } from "vitest";

import { isGitHubConfigured } from "@/server/auth/config";
import { buildTestAuth, signIn } from "@/tests/fixtures/auth";
import { NOW } from "@/tests/fixtures/clock";

const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;
const GITHUB_APP = {
	clientId: "fake-github-client-id",
	clientSecret: "fake-github-client-secret",
};

describe("buildAuthOptions", () => {
	test("the session cookie resolves to its user when the user is signed in", async () => {
		const auth = buildTestAuth();
		const { headers, user } = await signIn(auth, {
			email: "ana@example.test",
		});

		const session = await auth.api.getSession({ headers });

		expect(session?.user).toMatchObject({ id: user.id, email: user.email });
	});

	test("the session is null when the request has no cookie", async () => {
		const auth = buildTestAuth();

		const session = await auth.api.getSession({ headers: new Headers() });

		expect(session).toBeNull();
	});

	test("the session is null when the cookie is signed with another secret", async () => {
		const database = memoryAdapter({
			user: [],
			session: [],
			account: [],
			verification: [],
		});
		const forger = buildTestAuth({
			database,
			secret: "another-fake-secret-for-tests-0123456789",
		});
		const { headers } = await signIn(forger);
		const auth = buildTestAuth({ database });

		const session = await auth.api.getSession({ headers });

		expect(session).toBeNull();
	});

	test("the session is still valid six days after sign-in", async () => {
		const auth = buildTestAuth();
		const { headers } = await signIn(auth);
		vi.setSystemTime(NOW.getTime() + 6 * ONE_DAY_IN_MS);

		const session = await auth.api.getSession({ headers });

		expect(session).not.toBeNull();
	});

	test("the session is null when it is more than seven days old", async () => {
		const auth = buildTestAuth();
		const { headers } = await signIn(auth);
		vi.setSystemTime(NOW.getTime() + 8 * ONE_DAY_IN_MS);

		const session = await auth.api.getSession({ headers });

		expect(session).toBeNull();
	});

	test("the session is null when its user was deleted", async () => {
		const auth = buildTestAuth();
		const { headers, user } = await signIn(auth);
		const { test: helpers } = await auth.$context;
		await helpers.deleteUser(user.id);

		const session = await auth.api.getSession({ headers });

		expect(session).toBeNull();
	});

	test("the session is null when the user has signed out", async () => {
		const auth = buildTestAuth();
		const { headers } = await signIn(auth);
		await auth.api.signOut({ headers });

		const session = await auth.api.getSession({ headers });

		expect(session).toBeNull();
	});

	test("signing in with GitHub is refused when the GitHub app keys are not set", async () => {
		const auth = buildTestAuth();

		const signingIn = auth.api.signInSocial({ body: { provider: "github" } });

		await expect(signingIn).rejects.toMatchObject({
			body: { code: "PROVIDER_NOT_FOUND" },
		});
	});

	test("signing in with GitHub sends the user to GitHub when the GitHub app keys are set", async () => {
		const auth = buildTestAuth({ github: GITHUB_APP });

		const { url } = await auth.api.signInSocial({
			body: { provider: "github", callbackURL: "/" },
		});

		const authorize = new URL(url ?? "");
		expect(authorize.origin + authorize.pathname).toBe(
			"https://github.com/login/oauth/authorize",
		);
		expect(authorize.searchParams.get("client_id")).toBe(GITHUB_APP.clientId);
		expect(authorize.searchParams.get("redirect_uri")).toBe(
			"http://app.test/api/auth/callback/github",
		);
	});
});

describe("isGitHubConfigured", () => {
	test.each([
		{ app: GITHUB_APP, offered: true },
		{ app: { clientId: GITHUB_APP.clientId }, offered: false },
		{ app: { clientSecret: GITHUB_APP.clientSecret }, offered: false },
		{ app: { clientId: "", clientSecret: "" }, offered: false },
	])(
		"sign-in with GitHub is offered: $offered, for $app",
		({ app, offered }) => {
			const configured = isGitHubConfigured(app);

			expect(configured).toBe(offered);
		},
	);
});
