import { describe, expect, test } from "vitest";

import { buildSessionHelpers } from "@/server/auth/session";
import { buildTestAuth, signIn } from "@/tests/fixtures/auth";

const helpersFor = (auth: ReturnType<typeof buildTestAuth>, headers: Headers) =>
	buildSessionHelpers({ auth, readHeaders: () => Promise.resolve(headers) });

describe("requireSession", () => {
	test("the session is returned when the request carries a session cookie", async () => {
		const auth = buildTestAuth();
		const { headers, user } = await signIn(auth);
		const { requireSession } = helpersFor(auth, headers);

		const session = await requireSession();

		expect(session.user.id).toBe(user.id);
	});

	test("the request is redirected to sign-in when it has no session", async () => {
		const { requireSession } = helpersFor(buildTestAuth(), new Headers());

		const requiring = requireSession();

		await expect(requiring).rejects.toMatchObject({
			digest: "NEXT_REDIRECT;replace;/sign-in;307;",
		});
	});

	test.each([
		{
			requested: "/dashboard/x?tab=2",
			signIn: "/sign-in?callbackUrl=%2Fdashboard%2Fx%3Ftab%3D2",
		},
		{ requested: "//evil.example", signIn: "/sign-in" },
		{ requested: "https://evil.example", signIn: "/sign-in" },
		{ requested: "/%5Cevil.example", signIn: "/sign-in" },
	])(
		"the request is redirected to $signIn when it asked for $requested",
		async ({ requested, signIn: target }) => {
			const headers = new Headers({ "x-requested-path": requested });
			const { requireSession } = helpersFor(buildTestAuth(), headers);

			const requiring = requireSession();

			await expect(requiring).rejects.toMatchObject({
				digest: `NEXT_REDIRECT;replace;${target};307;`,
			});
		},
	);

	test("the request is redirected to sign-in when its cookie is forged", async () => {
		const headers = new Headers({
			cookie: "better-auth.session_token=forged.token",
		});
		const { requireSession } = helpersFor(buildTestAuth(), headers);

		const requiring = requireSession();

		await expect(requiring).rejects.toMatchObject({
			digest: "NEXT_REDIRECT;replace;/sign-in;307;",
		});
	});
});

describe("getSession", () => {
	test("the session is null when the request has no cookie", async () => {
		const { getSession } = helpersFor(buildTestAuth(), new Headers());

		const session = await getSession();

		expect(session).toBeNull();
	});
});
